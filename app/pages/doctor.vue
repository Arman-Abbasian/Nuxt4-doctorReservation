<template>
  <NuxtLayout name="doctor">
    <NuxtPage />
  </NuxtLayout>
</template>
<script setup lang="ts">
definePageMeta({
  layout: false,
  middleware: 'auth',
  role: 'doctor',
})
</script>
