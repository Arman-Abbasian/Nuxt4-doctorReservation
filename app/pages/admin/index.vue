<script setup lang="ts">
import { useAdminStatisticsQuery } from '~/composables/api/admin/queries/useAdminStatisticsQuery'
import type { AdminStatisticsType } from '~~/shared/types/admin'
import type { ApiResponse } from '~~/shared/types/types'

const { data: initialStats } = await useFetch<ApiResponse<AdminStatisticsType>>(
  '/api/admin/statistics',
  {
    key: 'admin-statistics',
  },
)

const { data: statsRes } = useAdminStatisticsQuery(initialStats.value)

const stats = computed(() => statsRes.value?.data)
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-6">داشبورد مدیریت</h1>
    <div class="flex flex-wrap items-start gap-4">
      <div
        class="w-64 h-28 rounded-md flex flex-col justify-center items-center gap-2 bg-primary"
      >
        <span class="text-sm opacity-80">تعداد کاربران</span>
        <span class="text-2xl font-bold">{{ stats?.usersCount ?? 0 }}</span>
      </div>
      <div
        class="w-64 h-28 rounded-md flex flex-col justify-center items-center gap-2 bg-primary"
      >
        <span class="text-sm opacity-80">تعداد پزشکان</span>
        <span class="text-2xl font-bold">{{ stats?.doctorsCount ?? 0 }}</span>
      </div>
      <div
        class="w-64 h-28 rounded-md flex flex-col justify-center items-center gap-2 bg-primary"
      >
        <span class="text-sm opacity-80">تعداد تخصص‌ها</span>
        <span class="text-2xl font-bold">{{
          stats?.specialtiesCount ?? 0
        }}</span>
      </div>
      <div
        class="w-64 h-28 rounded-md flex flex-col justify-center items-center gap-2 bg-primary"
      >
        <span class="text-sm opacity-80">تعداد رزروها</span>
        <span class="text-2xl font-bold">{{
          stats?.reservationsCount ?? 0
        }}</span>
      </div>
      <div
        class="w-64 h-28 rounded-md flex flex-col justify-center items-center gap-2 bg-primary"
      >
        <span class="text-sm opacity-80">نظرات در انتظار تأیید</span>
        <span class="text-2xl font-bold">{{
          stats?.pendingCommentsCount ?? 0
        }}</span>
      </div>
    </div>
  </div>
</template>
