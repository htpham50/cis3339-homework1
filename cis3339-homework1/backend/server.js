require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
app.use(express.json());

// Define the MongoDB document shapes for students, courses, and enrollments.
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  studentId: { type: String, required: true, trim: true, unique: true },
  phone: { type: String, required: true, trim: true },
  zip: { type: String, required: true, trim: true }
}, { timestamps: true });

const courseSchema = new mongoose.Schema({
  courseId: { type: String, required: true, trim: true, unique: true },
  name: { type: String, required: true, trim: true }
}, { timestamps: true });

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true }
}, { timestamps: true });

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Student = mongoose.model('Student', studentSchema);
const Course = mongoose.model('Course', courseSchema);
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

const publicStudent = (student) => ({
  _id: student._id,
  name: student.name,
  id: student.studentId,
  studentId: student.studentId,
  phone: student.phone,
  zip: student.zip
});

const publicCourse = (course) => ({
  _id: course._id,
  id: course.courseId,
  courseId: course.courseId,
  name: course.name
});

// Pass async route failures to Express's shared error handler.
function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'unavailable' });
});

// Student and course routes manage records; deleting either also removes related enrollments.
app.get('/api/students', asyncRoute(async (req, res) => {
  const search = (req.query.search || '').trim();
  const filter = search ? { name: { $regex: search, $options: 'i' } } : {};
  const students = await Student.find(filter).sort({ name: 1 });
  res.json(students.map(publicStudent));
}));

app.post('/api/students', asyncRoute(async (req, res) => {
  const student = await Student.create({
    name: req.body.name,
    studentId: req.body.studentId || req.body.id,
    phone: req.body.phone,
    zip: req.body.zip
  });
  res.status(201).json(publicStudent(student));
}));

app.delete('/api/students/:id', asyncRoute(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  await Enrollment.deleteMany({ student: student._id });
  await student.deleteOne();
  res.json({ message: 'Student deleted successfully', student: publicStudent(student) });
}));

app.get('/api/courses', asyncRoute(async (req, res) => {
  const courses = await Course.find().sort({ courseId: 1 });
  res.json(courses.map(publicCourse));
}));

app.post('/api/courses', asyncRoute(async (req, res) => {
  const course = await Course.create({
    courseId: req.body.courseId || req.body.id,
    name: req.body.name
  });
  res.status(201).json(publicCourse(course));
}));

app.delete('/api/courses/:id', asyncRoute(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();
  res.json({ message: 'Course deleted successfully', course: publicCourse(course) });
}));

app.get('/api/enrollments', asyncRoute(async (req, res) => {
  const filter = req.query.courseId ? { course: req.query.courseId } : {};
  const enrollments = await Enrollment.find(filter)
    .populate('student')
    .populate('course')
    .sort({ 'student.name': 1 });
  res.json(enrollments.map((enrollment) => ({
    _id: enrollment._id,
    student: enrollment.student ? publicStudent(enrollment.student) : null,
    course: enrollment.course ? publicCourse(enrollment.course) : null
  })));
}));

app.post('/api/enrollments', asyncRoute(async (req, res) => {
  const { studentId, courseId } = req.body;
  if (!studentId || !courseId) {
    return res.status(400).json({ error: 'Student and course are required' });
  }
  if (!mongoose.isValidObjectId(studentId) || !mongoose.isValidObjectId(courseId)) {
    return res.status(400).json({ error: 'Invalid student or course selection' });
  }
  const [student, course] = await Promise.all([
    Student.findById(studentId),
    Course.findById(courseId)
  ]);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  res.status(201).json({
    _id: enrollment._id,
    student: publicStudent(student),
    course: publicCourse(course)
  });
}));

// Backward-compatible aliases for the starter API.
app.post('/find-student', asyncRoute(async (req, res) => {
  if (!req.body.name) return res.status(400).json({ error: 'Student name is required' });
  const student = await Student.findOne({ name: { $regex: `^${req.body.name}$`, $options: 'i' } });
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(publicStudent(student));
}));

app.post('/add-student', asyncRoute(async (req, res) => {
  const student = await Student.create({
    name: req.body.name,
    studentId: req.body.id,
    phone: req.body.phone,
    zip: req.body.zip
  });
  res.status(201).json({ message: 'Student added successfully', student: publicStudent(student) });
}));

app.post('/delete-student', asyncRoute(async (req, res) => {
  const student = await Student.findOne({ name: req.body.name });
  if (!student) return res.status(404).json({ error: 'Student not found' });
  await Enrollment.deleteMany({ student: student._id });
  await student.deleteOne();
  res.json({ message: 'Student deleted successfully', student: publicStudent(student) });
}));

const distDir = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(distDir));
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(distDir, 'index.html'), (error) => {
    if (error) res.status(404).json({ error: 'Production build not found. Run npm run build.' });
  });
});

app.use((error, req, res, next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: error.message });
  }
  if (error && (error.code === 11000 || error.code === 11001)) {
    return res.status(409).json({ error: 'Duplicate record. This student, course, or enrollment already exists.' });
  }
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: 'Invalid ID' });
  }
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cis3339_homework1';

// Connect and initialize indexes before starting the API server.
async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    await Promise.all([
      Student.init(),
      Course.init(),
      Enrollment.init()
    ]);
    app.listen(PORT, () => {
      console.log(`Application running at http://localhost:${PORT}`);
      console.log(`MongoDB connected: ${MONGODB_URI}`);
    });
  } catch (error) {
    console.error(`Unable to start: ${error.message}`);
    console.error('Make sure MongoDB Community Edition is running and MONGODB_URI is valid.');
    process.exit(1);
  }
}

start();
