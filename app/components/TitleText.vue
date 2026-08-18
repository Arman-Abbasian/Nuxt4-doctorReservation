<script setup lang="ts">
//props
const props = defineProps({
  title: String,
  text: String,
})
</script>

<template>
  <div class="flex flex-col gap-1 w-full">
    <p class="font-bold">{{ title }}:</p>
    <p>{{ text }}</p>
  </div>
</template>
