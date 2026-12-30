<script setup lang="ts">
//props
const props = defineProps({
  title: String,
  text: String,
})
</script>

<template>
  <div class="flex gap-3 w-full">
    <p class="font-bold">{{ title }}:</p>
    <p>{{ text }}</p>
  </div>
</template>
