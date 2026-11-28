<script setup>
defineProps({
  type: { type: String, default: 'success' },
  message: { type: String, default: '' }
})
</script>

<template>
  <div v-if="message" :class="['feedback', `feedback-${type}`]" role="status">
    {{ message }}
  </div>
</template>
