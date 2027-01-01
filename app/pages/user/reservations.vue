<script setup lang="ts">
import dayjs from 'dayjs'
import { useAddComment } from '~/composables/api/comment/mutations/useAddComment'
import { useCancelUserReservation } from '~/composables/api/user/mutations/useCancelUserReservation'
import { useUserReservationsQuery } from '~/composables/api/user/queries/useUserReservationsQuery'
import type { ReservationStatus } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'
import type { UserReservationType } from '~~/shared/types/user'

const { data: initialReservations } = await useFetch<
  ApiResponse<UserReservationType[]>
>('/api/user/reservations', {
  key: 'user-reservations',
})

const { data: reservationsRes, isFetching } = useUserReservationsQuery(
  initialReservations.value,
)
const cancelReservation = useCancelUserReservation()
const addComment = useAddComment()

const reservations = computed(() => reservationsRes.value?.data ?? [])

const statusLabels: Record<ReservationStatus, string> = {
  pending: 'در انتظار',
  reserved: 'رزرو شده',
  canceledByDoctor: 'لغو توسط پزشک',
  canceledByUser: 'لغو توسط شما',
}

const statusClasses: Record<ReservationStatus, string> = {
  pending: 'bg-yellow-500/20 text-yellow-300',
  reserved: 'bg-green-500/20 text-green-300',
  canceledByDoctor: 'bg-red-500/20 text-red-300',
  canceledByUser: 'bg-gray-500/20 text-gray-300',
}

const canCancel = (item: UserReservationType) => {
  if (item.status !== 'reserved') return false
  return dayjs(`${item.date} ${item.time}`, 'YYYY-MM-DD HH:mm').isAfter(dayjs())
}

const canComment = (item: UserReservationType) => {
  if (item.status !== 'reserved' || item.hasComment || !item.doctorId?._id) {
    return false
  }
  return dayjs(`${item.date} ${item.time}`, 'YYYY-MM-DD HH:mm')
    .add(1, 'hour')
    .isBefore(dayjs())
}

const cancelHandler = async (id: string) => {
  try {
    await cancelReservation.mutateAsync(id)
  } catch (err: any) {
    alert(err?.data?.message || 'خطا در لغو نوبت')
  }
}

const commentingId = ref<string | null>(null)
const rating = ref(5)
const commentText = ref('')
const commentMessage = ref('')
const commentError = ref('')

const openCommentForm = (reservationId: string) => {
  commentingId.value = reservationId
  rating.value = 5
  commentText.value = ''
  commentMessage.value = ''
  commentError.value = ''
}

const submitComment = async (item: UserReservationType) => {
  if (!item.doctorId?._id) return
  commentError.value = ''
  commentMessage.value = ''

  try {
    await addComment.mutateAsync({
      doctorId: item.doctorId._id,
      reservationId: item._id,
      rating: rating.value,
      comment: commentText.value.trim() || undefined,
    })
    commentMessage.value = 'نظر شما ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.'
    commentingId.value = null
  } catch (err: any) {
    commentError.value = err?.data?.message || 'خطا در ثبت نظر'
  }
}
</script>

<template>
  <div class="p-6 space-y-6">
    <h1 class="text-2xl font-bold">نوبت‌های من</h1>

    <p v-if="commentMessage" class="text-sm text-green-400">
      {{ commentMessage }}
    </p>

    <div v-if="isFetching && !reservations.length" class="animate-pulse">
      در حال بارگذاری...
    </div>

    <div v-else-if="!reservations.length" class="space-y-3 text-gray-300">
      <p>هنوز نوبتی ثبت نکرده‌اید.</p>
      <NuxtLink to="/doctors" class="text-blue-300 underline text-sm">
        مشاهده پزشکان و رزرو نوبت
      </NuxtLink>
    </div>

    <div v-else class="grid gap-4">
      <div
        v-for="item in reservations"
        :key="item._id"
        class="p-4 rounded-lg bg-white/10 border border-white/10 space-y-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1 text-sm">
            <p class="font-semibold text-base">
              دکتر {{ item.doctorId?.firstName }} {{ item.doctorId?.lastName }}
            </p>
            <p class="text-blue-300 text-xs">
              {{ item.doctorId?.doctorInfo?.specialty?.persianName || 'تخصص نامشخص' }}
            </p>
            <p>
              <span class="text-gray-300">تاریخ و ساعت:</span>
              <span dir="ltr" class="mx-1">{{ item.date }} — {{ item.time }}</span>
            </p>
            <p v-if="item.description" class="text-gray-300">
              توضیحات: {{ item.description }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <span
              class="px-3 py-1 rounded-full text-xs"
              :class="statusClasses[item.status]"
            >
              {{ statusLabels[item.status] }}
            </span>

            <button
              v-if="canCancel(item)"
              type="button"
              class="px-3 py-1.5 rounded-md text-xs bg-red-600 hover:bg-red-700 disabled:opacity-50"
              :disabled="cancelReservation.isPending.value"
              @click="cancelHandler(item._id)"
            >
              لغو نوبت
            </button>

            <button
              v-if="canComment(item)"
              type="button"
              class="px-3 py-1.5 rounded-md text-xs bg-primary hover:bg-primary/80"
              @click="openCommentForm(item._id)"
            >
              ثبت نظر
            </button>

            <span
              v-else-if="item.hasComment"
              class="text-xs text-green-300"
            >
              نظر ثبت شده
            </span>
          </div>
        </div>

        <form
          v-if="commentingId === item._id"
          class="pt-3 border-t border-white/10 space-y-3 max-w-md"
          @submit.prevent="submitComment(item)"
        >
          <div class="flex items-center gap-2 text-sm">
            <span>امتیاز:</span>
            <button
              v-for="star in 5"
              :key="star"
              type="button"
              class="text-xl"
              :class="star <= rating ? 'text-yellow-300' : 'text-gray-500'"
              @click="rating = star"
            >
              ★
            </button>
          </div>

          <textarea
            v-model="commentText"
            rows="2"
            maxlength="1000"
            placeholder="تجربه ویزیت خود را بنویسید (اختیاری)..."
            class="w-full px-3 py-2 rounded-lg bg-primary-dark border border-white/20 text-white text-sm"
          />

          <p v-if="commentError" class="text-xs text-red-400">
            {{ commentError }}
          </p>

          <div class="flex items-center gap-2">
            <button
              type="submit"
              class="px-4 py-1.5 rounded-md text-xs bg-primary hover:bg-primary/80 disabled:opacity-50"
              :disabled="addComment.isPending.value"
            >
              {{ addComment.isPending.value ? 'در حال ارسال...' : 'ارسال نظر' }}
            </button>
            <button
              type="button"
              class="px-4 py-1.5 rounded-md text-xs border border-white/20"
              @click="commentingId = null"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
