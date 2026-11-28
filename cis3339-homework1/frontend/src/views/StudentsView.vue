<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useAppStore } from '../stores/app'
import PageHeader from '../components/PageHeader.vue'
import FeedbackBanner from '../components/FeedbackBanner.vue'

const store = useAppStore()
const search = ref('')
const form = reactive({ name: '', studentId: '', phone: '', zip: '' })

onMounted(() => store.loadStudents().catch(() => {}))

async function submitSearch() {
  await store.loadStudents(search.value).catch(() => {})
}

async function submitStudent() {
  await store.addStudent({ ...form }).catch(() => {})
  if (!store.error) Object.assign(form, { name: '', studentId: '', phone: '', zip: '' })
}

async function deleteStudent(student) {
  if (window.confirm(`Delete ${student.name}? This will also remove their enrollments.`)) {
    await store.deleteStudent(student._id).catch(() => {})
  }
}
</script>

<template>
  <section>
    <PageHeader title="Students" subtitle="Add, find, and manage enrolled students." />
    <FeedbackBanner type="error" :message="store.error" />
    <FeedbackBanner :message="store.success" />

    <div class="layout-grid">
      <article class="panel">
        <h2>Add a student</h2>
        <form class="form-grid" @submit.prevent="submitStudent">
          <label>Name<input v-model.trim="form.name" required autocomplete="name" /></label>
          <label>Student ID<input v-model.trim="form.studentId" required inputmode="numeric" /></label>
          <label>Phone number<input v-model.trim="form.phone" required autocomplete="tel" /></label>
          <label>ZIP code<input v-model.trim="form.zip" required autocomplete="postal-code" /></label>
          <button class="primary" type="submit" :disabled="store.loading">Add student</button>
        </form>
      </article>

      <article class="panel">
        <h2>Find a student</h2>
        <form class="search-form" @submit.prevent="submitSearch">
          <label>Search by name
            <input v-model.trim="search" placeholder="Enter a name" />
          </label>
          <button type="submit" :disabled="store.loading">Search</button>
        </form>
      </article>
    </div>

    <article class="panel table-panel">
      <div class="panel-heading">
        <h2>Student list</h2>
        <span v-if="store.loading" class="muted">Loading...</span>
      </div>
      <div v-if="store.students.length" class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Student ID</th><th>Phone</th><th>ZIP</th><th><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>
            <tr v-for="student in store.students" :key="student._id">
              <td>{{ student.name }}</td><td>{{ student.studentId }}</td><td>{{ student.phone }}</td><td>{{ student.zip }}</td>
              <td><button class="danger-link" type="button" @click="deleteStudent(student)">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else-if="!store.loading" class="empty">No students found.</p>
    </article>
  </section>
</template>
