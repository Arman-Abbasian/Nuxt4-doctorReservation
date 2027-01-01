<template>
  <NuxtLayout name="user">
    <NuxtPage />
  </NuxtLayout>
</template>
<script setup lang="ts">
definePageMeta({
  layout: false,
  middleware: 'auth',
  role: 'user',
})
</script>
