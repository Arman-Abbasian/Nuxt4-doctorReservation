<script setup lang="ts">
import { useUserProfileQuery } from '~/composables/api/user/queries/useUserProfileQuery'
import { useUserReservationsQuery } from '~/composables/api/user/queries/useUserReservationsQuery'
import type { ApiResponse } from '~~/shared/types/types'
import type { UserProfileType, UserReservationType } from '~~/shared/types/user'

const [{ data: initialProfile }, { data: initialReservations }] =
  await Promise.all([
    useFetch<ApiResponse<UserProfileType>>('/api/user/profile', {
      key: 'user-profile',
    }),
    useFetch<ApiResponse<UserReservationType[]>>('/api/user/reservations', {
      key: 'user-reservations',
    }),
  ])

const { data: profileRes } = useUserProfileQuery(initialProfile.value)
const { data: reservationsRes } = useUserReservationsQuery(
  initialReservations.value,
)

const profile = computed(() => profileRes.value?.data)
const reservations = computed(() => reservationsRes.value?.data ?? [])
const activeCount = computed(
  () => reservations.value.filter((r) => r.status === 'reserved').length,
)
</script>

<template>
  <div class="p-6 space-y-6">
    <h1 class="text-2xl font-bold">پنل کاربری</h1>

    <div
      v-if="profile && !profile.isProfileCompleted"
      class="p-4 rounded-lg bg-yellow-500/20 border border-yellow-500/30 text-yellow-200 text-sm flex flex-wrap items-center justify-between gap-2"
    >
      <span>برای رزرو نوبت، لطفاً ابتدا نام و نام خانوادگی خود را تکمیل کنید.</span>
      <NuxtLink to="/user/profile" class="underline font-medium">
        تکمیل پروفایل
      </NuxtLink>
    </div>

    <div class="flex flex-wrap gap-4">
      <div
        class="w-64 h-28 rounded-md flex flex-col justify-center items-center gap-2 bg-primary"
      >
        <span class="text-sm opacity-80">کل نوبت‌ها</span>
        <span class="text-2xl font-bold">{{ reservations.length }}</span>
      </div>
      <div
        class="w-64 h-28 rounded-md flex flex-col justify-center items-center gap-2 bg-primary"
      >
        <span class="text-sm opacity-80">نوبت‌های فعال</span>
        <span class="text-2xl font-bold">{{ activeCount }}</span>
      </div>
    </div>

    <NuxtLink
      to="/doctors"
      class="inline-block px-5 py-2.5 rounded-lg bg-primary hover:bg-primary/80 text-sm font-medium"
    >
      مشاهده پزشکان و رزرو نوبت
    </NuxtLink>
  </div>
</template>
