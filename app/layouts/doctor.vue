<script setup lang="ts"></script>
<template>
  <div class="flex w-screen h-screen">
    <div class="w-64 bg-primary overflow-auto pt-4">
      <ul class="flex flex-col gap-4 px-4">
        <li><NuxtLink to="/doctor">خانه</NuxtLink></li>
        <li><NuxtLink to="/doctor/profile">پروفایل</NuxtLink></li>
        <li><NuxtLink to="/doctor/reservations">وقت ها</NuxtLink></li>
        <li><NuxtLink to="/doctor/schedule">برنامه کاری</NuxtLink></li>
        <li><NuxtLink to="/doctor/comments">نظرات</NuxtLink></li>
      </ul>
    </div>
    <div class="flex-1 overflow-auto pt-4 px-4"><slot /></div>
  </div>
</template>
