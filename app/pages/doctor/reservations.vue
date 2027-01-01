<script setup lang="ts">
import { useCancelDoctorReservation } from '~/composables/api/doctor/mutations/useCancelDoctorReservation'
import { useDoctorReservationsQuery } from '~/composables/api/doctor/queries/useDoctorReservationsQuery'
import type {
  DoctorReservationType,
  ReservationStatus,
} from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

const { data: initialReservations } = await useFetch<
  ApiResponse<DoctorReservationType[]>
>('/api/doctor/reservations', {
  key: 'doctor-reservations',
})

const { data: reservationsRes, isFetching } = useDoctorReservationsQuery(
  initialReservations.value,
)
const cancelReservation = useCancelDoctorReservation()

const activeFilter = ref<'all' | ReservationStatus>('all')

const statusLabels: Record<ReservationStatus, string> = {
  pending: 'در انتظار',
  reserved: 'رزرو شده',
  canceledByDoctor: 'لغو توسط پزشک',
  canceledByUser: 'لغو توسط بیمار',
}

const statusClasses: Record<ReservationStatus, string> = {
  pending: 'bg-yellow-500/20 text-yellow-300',
  reserved: 'bg-green-500/20 text-green-300',
  canceledByDoctor: 'bg-red-500/20 text-red-300',
  canceledByUser: 'bg-gray-500/20 text-gray-300',
}

const filteredReservations = computed(() => {
  const list = reservationsRes.value?.data ?? []
  if (activeFilter.value === 'all') return list
  return list.filter((item) => item.status === activeFilter.value)
})

const cancelHandler = async (id: string) => {
  try {
    await cancelReservation.mutateAsync(id)
  } catch (err: any) {
    alert(err?.data?.message || 'خطا در لغو نوبت')
  }
}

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
    <h1 class="text-2xl font-bold">لیست نوبت‌ها</h1>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="tab in [
          { key: 'all', label: 'همه' },
          { key: 'reserved', label: 'رزرو شده' },
          { key: 'canceledByDoctor', label: 'لغو توسط پزشک' },
          { key: 'canceledByUser', label: 'لغو توسط بیمار' },
        ]"
        :key="tab.key"
        type="button"
        class="px-4 py-2 rounded-lg text-sm transition-colors"
        :class="
          activeFilter === tab.key
            ? 'bg-primary text-primary-foreground'
            : 'bg-white/10 hover:bg-white/20'
        "
        @click="activeFilter = tab.key as 'all' | ReservationStatus"
      >
        {{ tab.label }}
      </button>
    </div>

    <div v-if="isFetching && !reservationsRes?.data" class="animate-pulse">
      در حال بارگذاری...
    </div>

    <div v-else-if="!filteredReservations.length" class="text-gray-300">
      نوبتی برای نمایش وجود ندارد.
    </div>

    <div v-else class="grid gap-4">
      <div
        v-for="item in filteredReservations"
        :key="item._id"
        class="p-4 rounded-lg bg-white/10 border border-white/10 flex flex-wrap items-center justify-between gap-4"
      >
        <div class="space-y-1 text-sm">
          <p class="font-semibold text-base">{{ fullName(item.userId) }}</p>
          <p v-if="item.userId?.mobile" class="text-gray-300" dir="ltr">
            {{ item.userId.mobile }}
          </p>
          <p>
            <span class="text-gray-300">تاریخ و ساعت:</span>
            <span dir="ltr" class="mx-1">{{ item.date }} — {{ item.time }}</span>
          </p>
          <p v-if="item.description" class="text-gray-300">
            توضیحات: {{ item.description }}
          </p>
        </div>

        <div class="flex items-center gap-3">
          <span
            class="px-3 py-1 rounded-full text-xs"
            :class="statusClasses[item.status]"
          >
            {{ statusLabels[item.status] }}
          </span>
          <button
            v-if="item.status === 'reserved'"
            type="button"
            class="px-3 py-1.5 rounded-md text-xs bg-red-600 hover:bg-red-700 disabled:opacity-50"
            :disabled="cancelReservation.isPending.value"
            @click="cancelHandler(item._id)"
          >
            لغو نوبت
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
