<template>
  <NuxtLayout name="admin">
    <NuxtPage />
  </NuxtLayout>
</template>
<script setup lang="ts">
definePageMeta({
  layout: false,
  middleware: 'auth',
  role: 'admin',
})
</script>
