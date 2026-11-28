<script setup>
import { onMounted, reactive } from 'vue'
import { useAppStore } from '../stores/app'
import PageHeader from '../components/PageHeader.vue'
import FeedbackBanner from '../components/FeedbackBanner.vue'

const store = useAppStore()
const form = reactive({ courseId: '', name: '' })

onMounted(() => store.loadCourses().catch(() => {}))

async function submitCourse() {
  await store.addCourse({ ...form }).catch(() => {})
  if (!store.error) Object.assign(form, { courseId: '', name: '' })
}

async function deleteCourse(course) {
  if (window.confirm(`Delete ${course.courseId}? This will also remove its enrollments.`)) {
    await store.deleteCourse(course._id).catch(() => {})
  }
}
</script>

<template>
  <section>
    <PageHeader title="Courses" subtitle="Create courses and maintain the course catalog." />
    <FeedbackBanner type="error" :message="store.error" />
    <FeedbackBanner :message="store.success" />

    <div class="layout-grid">
      <article class="panel">
        <h2>Add a course</h2>
        <form class="form-grid" @submit.prevent="submitCourse">
          <label>Course ID<input v-model.trim="form.courseId" required placeholder="CIS 3339" /></label>
          <label>Course name<input v-model.trim="form.name" required placeholder="Enterprise Applications Development" /></label>
          <button class="primary" type="submit" :disabled="store.loading">Add course</button>
        </form>
      </article>
    </div>

    <article class="panel table-panel">
      <div class="panel-heading">
        <h2>Course catalog</h2>
        <span v-if="store.loading" class="muted">Loading...</span>
      </div>
      <div v-if="store.courses.length" class="table-wrap">
        <table>
          <thead><tr><th>Course ID</th><th>Course name</th><th><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>
            <tr v-for="course in store.courses" :key="course._id">
              <td>{{ course.courseId }}</td><td>{{ course.name }}</td>
              <td><button class="danger-link" type="button" @click="deleteCourse(course)">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else-if="!store.loading" class="empty">No courses found.</p>
    </article>
  </section>
</template>
