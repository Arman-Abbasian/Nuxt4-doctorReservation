<script setup lang="ts">
import { useDoctorCommentsQuery } from '~/composables/api/doctor/queries/useDoctorCommentsQuery'
import type { DoctorCommentType } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

const { data: initialComments } = await useFetch<
  ApiResponse<DoctorCommentType[]>
>('/api/doctor/comments', {
  key: 'doctor-comments',
})

const { data: commentsRes, isFetching } = useDoctorCommentsQuery(
  initialComments.value,
)

const statusLabels: Record<DoctorCommentType['status'], string> = {
  pending: 'در انتظار تأیید',
  approved: 'منتشر شده',
  rejected: 'رد شده',
}

const statusClasses: Record<DoctorCommentType['status'], string> = {
  pending: 'bg-yellow-500/20 text-yellow-300',
  approved: 'bg-green-500/20 text-green-300',
  rejected: 'bg-red-500/20 text-red-300',
}

const comments = computed(() => commentsRes.value?.data ?? [])

const fullName = (
  person?: { firstName: string | null; lastName: string | null } | null,
) => {
  if (!person) return 'نامشخص'
  const name = `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim()
  return name || 'بدون نام'
}
</script>

<template>
  <div class="p-6 space-y-6">
    <h1 class="text-2xl font-bold">نظرات بیماران</h1>

    <div v-if="isFetching && !commentsRes?.data" class="animate-pulse">
      در حال بارگذاری...
    </div>

    <div v-else-if="!comments.length" class="text-gray-300">
      هنوز نظری ثبت نشده است.
    </div>

    <div v-else class="grid gap-4">
      <div
        v-for="item in comments"
        :key="item._id"
        class="p-4 rounded-lg bg-white/10 border border-white/10 space-y-2"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-sm space-y-1">
            <p class="font-semibold">{{ fullName(item.userId) }}</p>
            <p v-if="item.reservationId" class="text-gray-300 text-xs">
              نوبت: {{ item.reservationId.date }} — {{ item.reservationId.time }}
            </p>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-yellow-300 font-bold">{{ item.rating }} / 5</span>
            <span
              class="px-3 py-1 rounded-full text-xs"
              :class="statusClasses[item.status]"
            >
              {{ statusLabels[item.status] }}
            </span>
          </div>
        </div>
        <p v-if="item.comment" class="text-sm leading-relaxed">
          {{ item.comment }}
        </p>
      </div>
    </div>
  </div>
</template>
