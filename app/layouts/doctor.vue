<script setup lang="ts">
import { useLogout } from '~/composables/api/auth/mutations/useLogout'

const logout = useLogout()
</script>
<template>
  <div class="flex w-screen h-screen">
    <div
      class="w-64 bg-primary overflow-auto pt-4 flex flex-col justify-between pb-6"
    >
      <ul class="flex flex-col gap-4 px-4">
        <li><NuxtLink to="/doctor">خانه</NuxtLink></li>
        <li><NuxtLink to="/doctor/profile">پروفایل</NuxtLink></li>
        <li><NuxtLink to="/doctor/reservations">وقت ها</NuxtLink></li>
        <li><NuxtLink to="/doctor/schedule">برنامه کاری</NuxtLink></li>
        <li><NuxtLink to="/doctor/comments">نظرات</NuxtLink></li>
        <li><NuxtLink to="/">بازگشت به سایت</NuxtLink></li>
      </ul>

      <div class="px-4">
        <button
          type="button"
          class="w-full py-2 rounded-md bg-primary-dark hover:bg-white/10 text-sm disabled:opacity-50"
          :disabled="logout.isPending.value"
          @click="logout.mutate()"
        >
          خروج از حساب
        </button>
      </div>
    </div>
    <div class="flex-1 overflow-auto pt-4 px-4"><slot /></div>
  </div>
</template>
