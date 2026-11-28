<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <RouterLink class="brand" to="/students" aria-label="Student Management home">
        <span class="brand-mark">SM</span>
        <span>Student Management</span>
      </RouterLink>
      <nav aria-label="Main navigation">
        <RouterLink to="/students">Students</RouterLink>
        <RouterLink to="/courses">Courses</RouterLink>
        <RouterLink to="/enrollments">Enrollments</RouterLink>
      </nav>
    </header>
    <!-- Keep the shared navigation visible while the selected page changes. -->
    <main><RouterView /></main>
  </div>
</template>
