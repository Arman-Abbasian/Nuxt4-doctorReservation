<script setup lang="ts">
import { useDoctorStatisticsQuery } from '~/composables/api/doctor/queries/useDoctorStatisticsQuery'
import type { DoctorStatisticsType } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

const { data: initialStats } = await useFetch<ApiResponse<DoctorStatisticsType>>(
  '/api/doctor/statistics',
  {
    key: 'doctor-statistics',
  },
)

const { data: statsRes } = useDoctorStatisticsQuery(initialStats.value)
const stats = computed(() => statsRes.value?.data)
</script>

<template>
  <div class="p-6 space-y-6">
    <h1 class="text-2xl font-bold">داشبورد پزشک</h1>

    <div class="flex flex-wrap items-start gap-4">
      <div
        class="w-64 h-28 rounded-md flex flex-col justify-center items-center gap-2 bg-primary"
      >
        <span class="text-sm opacity-80">سابقه حضور (روز)</span>
        <span class="text-2xl font-bold">{{ stats?.daysOnPlatform ?? 0 }}</span>
      </div>
      <div
        class="w-64 h-28 rounded-md flex flex-col justify-center items-center gap-2 bg-primary"
      >
        <span class="text-sm opacity-80">کل نوبت‌ها</span>
        <span class="text-2xl font-bold">{{
          stats?.totalReservations ?? 0
        }}</span>
      </div>
    </div>

    <div v-if="stats?.reservationsByDate?.length" class="max-w-md space-y-2">
      <h2 class="text-lg font-semibold">آمار نوبت‌ها بر اساس تاریخ</h2>
      <div
        v-for="item in stats.reservationsByDate"
        :key="item._id"
        class="flex items-center justify-between px-4 py-2 rounded-md bg-white/10"
      >
        <span dir="ltr">{{ item._id }}</span>
        <span class="font-bold">{{ item.count }} نوبت</span>
      </div>
    </div>
  </div>
</template>
