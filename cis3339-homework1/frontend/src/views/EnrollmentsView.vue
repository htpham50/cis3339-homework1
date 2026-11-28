<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useAppStore } from '../stores/app'
import PageHeader from '../components/PageHeader.vue'
import FeedbackBanner from '../components/FeedbackBanner.vue'

const store = useAppStore()
const form = reactive({ studentId: '', courseId: '' })
const selectedCourse = ref('')

onMounted(async () => {
  await Promise.all([
    store.loadStudents().catch(() => {}),
    store.loadCourses().catch(() => {})
  ])
})

async function submitEnrollment() {
  await store.addEnrollment(form.studentId, form.courseId).catch(() => {})
  if (!store.error) {
    selectedCourse.value = form.courseId
    await store.loadEnrollments(selectedCourse.value).catch(() => {})
  }
}

async function listRoster() {
  await store.loadEnrollments(selectedCourse.value).catch(() => {})
}
</script>

<template>
  <section>
    <PageHeader title="Enrollments" subtitle="Enroll students and review course rosters." />
    <FeedbackBanner type="error" :message="store.error" />
    <FeedbackBanner :message="store.success" />

    <div class="layout-grid">
      <article class="panel">
        <h2>Create an enrollment</h2>
        <form class="form-grid" @submit.prevent="submitEnrollment">
          <label>Student
            <select v-model="form.studentId" required>
              <option value="" disabled>Select a student</option>
              <option v-for="student in store.students" :key="student._id" :value="student._id">
                {{ student.name }} ({{ student.studentId }})
              </option>
            </select>
          </label>
          <label>Course
            <select v-model="form.courseId" required>
              <option value="" disabled>Select a course</option>
              <option v-for="course in store.courses" :key="course._id" :value="course._id">
                {{ course.courseId }} — {{ course.name }}
              </option>
            </select>
          </label>
          <button class="primary" type="submit" :disabled="store.loading || !store.students.length || !store.courses.length">
            Enroll student
          </button>
        </form>
      </article>

      <article class="panel">
        <h2>List a course roster</h2>
        <form class="search-form" @submit.prevent="listRoster">
          <label>Course
            <select v-model="selectedCourse" required>
              <option value="" disabled>Select a course</option>
              <option v-for="course in store.courses" :key="course._id" :value="course._id">
                {{ course.courseId }} — {{ course.name }}
              </option>
            </select>
          </label>
          <button type="submit" :disabled="store.loading || !selectedCourse">Show students</button>
        </form>
      </article>
    </div>

    <article class="panel table-panel">
      <div class="panel-heading"><h2>Enrolled students</h2></div>
      <div v-if="store.enrollments.length" class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Student ID</th><th>Phone</th><th>Course</th></tr></thead>
          <tbody>
            <tr v-for="enrollment in store.enrollments" :key="enrollment._id">
              <td>{{ enrollment.student.name }}</td><td>{{ enrollment.student.studentId }}</td>
              <td>{{ enrollment.student.phone }}</td><td>{{ enrollment.course.courseId }} — {{ enrollment.course.name }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else-if="!store.loading" class="empty">Select a course to view its students.</p>
    </article>
  </section>
</template>
