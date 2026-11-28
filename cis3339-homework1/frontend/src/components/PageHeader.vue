<script setup>
defineProps({ title: String, subtitle: String })
</script>

<template>
  <div class="page-header">
    <div>
      <p class="eyebrow">CIS 3339</p>
      <h1>{{ title }}</h1>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
  </div>
</template>
