import { defineStore } from 'pinia'
import { ref } from 'vue'

// Send JSON requests to the backend and surface API errors to the store.
async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error || 'The request could not be completed')
  return body
}

// Keep page data and request feedback shared across the student, course, and enrollment views.
export const useAppStore = defineStore('app', () => {
  const students = ref([])
  const courses = ref([])
  const enrollments = ref([])
  const loading = ref(false)
  const error = ref('')
  const success = ref('')

  function clearFeedback() {
    error.value = ''
    success.value = ''
  }

  // Apply consistent loading and feedback behavior to each store action.
  async function run(action, message) {
    loading.value = true
    clearFeedback()
    try {
      const result = await action()
      if (message) success.value = message
      return result
    } catch (caught) {
      error.value = caught.message
      throw caught
    } finally {
      loading.value = false
    }
  }

  async function loadStudents(search = '') {
    const query = search ? `?search=${encodeURIComponent(search)}` : ''
    students.value = await run(() => request(`/api/students${query}`))
  }
  async function addStudent(student) {
    const added = await run(() => request('/api/students', { method: 'POST', body: JSON.stringify(student) }), 'Student added successfully')
    students.value.push(added)
    students.value.sort((a, b) => a.name.localeCompare(b.name))
  }
  async function deleteStudent(id) {
    await run(() => request(`/api/students/${id}`, { method: 'DELETE' }), 'Student deleted successfully')
    students.value = students.value.filter((student) => student._id !== id)
  }
  async function loadCourses() {
    courses.value = await run(() => request('/api/courses'))
  }
  async function addCourse(course) {
    const added = await run(() => request('/api/courses', { method: 'POST', body: JSON.stringify(course) }), 'Course added successfully')
    courses.value.push(added)
    courses.value.sort((a, b) => a.courseId.localeCompare(b.courseId))
  }
  async function deleteCourse(id) {
    await run(() => request(`/api/courses/${id}`, { method: 'DELETE' }), 'Course deleted successfully')
    courses.value = courses.value.filter((course) => course._id !== id)
  }
  async function loadEnrollments(courseId = '') {
    const query = courseId ? `?courseId=${encodeURIComponent(courseId)}` : ''
    enrollments.value = await run(() => request(`/api/enrollments${query}`))
  }
  async function addEnrollment(studentId, courseId) {
    await run(() => request('/api/enrollments', { method: 'POST', body: JSON.stringify({ studentId, courseId }) }), 'Enrollment added successfully')
  }

  return {
    students, courses, enrollments, loading, error, success, clearFeedback,
    loadStudents, addStudent, deleteStudent, loadCourses, addCourse, deleteCourse,
    loadEnrollments, addEnrollment
  }
})
