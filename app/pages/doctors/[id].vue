<script setup lang="ts">
import dayjs from 'dayjs'
import {
  useAvailableTimesQuery,
  useGlobalDoctorDetailQuery,
} from '~/composables/api/global/queries/useGlobalDoctorDetailQuery'
import { useCreateReservation } from '~/composables/api/user/mutations/useCreateReservation'
import type { AuthUser } from '~~/shared/types/auth'
import type { PublicDoctorDetailType, WeekDay } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

const route = useRoute()
const doctorId = route.params.id as string
const authUser = useState<AuthUser | null>('auth-user', () => null)

const { data: initialDoctor, error: doctorError } = await useFetch<
  ApiResponse<PublicDoctorDetailType>
>(`/api/global/doctors/${doctorId}`, {
  key: `global-doctor-${doctorId}`,
})

if (doctorError.value || !initialDoctor.value?.data) {
  throw createError({ statusCode: 404, statusMessage: 'پزشک یافت نشد' })
}

const { data: doctorRes } = useGlobalDoctorDetailQuery(
  doctorId,
  initialDoctor.value,
)
const doctor = computed(() => doctorRes.value?.data)

const today = dayjs().format('YYYY-MM-DD')
const selectedDate = ref(today)
const selectedTime = ref('')
const description = ref('')
const bookingMessage = ref('')
const bookingError = ref('')

const { data: availableRes, isFetching: slotsLoading } = useAvailableTimesQuery(
  doctorId,
  selectedDate,
)
const slots = computed(() => availableRes.value?.data?.slots ?? [])

watch(selectedDate, () => {
  selectedTime.value = ''
  bookingMessage.value = ''
  bookingError.value = ''
})

const createReservation = useCreateReservation()

const bookHandler = async () => {
  if (!authUser.value) {
    return navigateTo('/auth')
  }
  if (!selectedTime.value) {
    bookingError.value = 'لطفاً یک ساعت خالی انتخاب کنید.'
    return
  }

  bookingMessage.value = ''
  bookingError.value = ''

  try {
    await createReservation.mutateAsync({
      doctorId,
      date: selectedDate.value,
      time: selectedTime.value,
      description: description.value.trim() || undefined,
    })
    bookingMessage.value = `نوبت شما برای ${selectedDate.value} ساعت ${selectedTime.value} با موفقیت ثبت شد.`
    selectedTime.value = ''
    description.value = ''
  } catch (err: any) {
    bookingError.value = err?.data?.message || 'خطا در ثبت نوبت'
  }
}

const dayLabels: Record<WeekDay, string> = {
  saturday: 'شنبه',
  sunday: 'یکشنبه',
  monday: 'دوشنبه',
  tuesday: 'سه‌شنبه',
  wednesday: 'چهارشنبه',
  thursday: 'پنج‌شنبه',
  friday: 'جمعه',
}

const formatPrice = (price?: number) => {
  if (!price) return 'تعیین نشده'
  return `${new Intl.NumberFormat('fa-IR').format(price)} تومان`
}

const fullName = (
  person?: { firstName: string | null; lastName: string | null } | null,
) => {
  if (!person) return 'کاربر'
  return `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim() || 'کاربر'
}
</script>

<template>
  <div v-if="doctor" class="max-w-4xl mx-auto px-6 py-8 space-y-8">
    <section
      class="p-6 rounded-lg bg-white/10 border border-white/10 space-y-4"
    >
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="space-y-1">
          <h1 class="text-2xl font-bold">
            دکتر {{ doctor.firstName }} {{ doctor.lastName }}
          </h1>
          <p class="text-blue-300">
            {{ doctor.doctorInfo?.specialty?.persianName || 'تخصص نامشخص' }}
          </p>
        </div>

        <div class="text-left space-y-1">
          <p class="text-yellow-300 font-bold">
            {{ doctor.averageRating || '—' }} ★ ({{ doctor.commentsCount }} نظر)
          </p>
          <p class="text-sm text-gray-200">
            هزینه ویزیت: {{ formatPrice(doctor.doctorInfo?.visitPrice) }}
          </p>
        </div>
      </div>

      <p v-if="doctor.doctorInfo?.bio" class="text-sm leading-relaxed text-gray-200">
        {{ doctor.doctorInfo.bio }}
      </p>

      <div v-if="doctor.doctorInfo?.workTimes?.length" class="pt-2 space-y-2">
        <h2 class="text-sm font-semibold text-gray-300">برنامه کاری هفتگی</h2>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="wt in doctor.doctorInfo.workTimes"
            :key="wt.day"
            class="px-3 py-1 rounded-md bg-primary-dark text-xs"
          >
            {{ dayLabels[wt.day] }}: {{ wt.start }} تا {{ wt.end }}
          </span>
        </div>
      </div>
    </section>

    <section
      class="p-6 rounded-lg bg-white/10 border border-white/10 space-y-4"
    >
      <h2 class="text-xl font-bold">رزرو نوبت</h2>

      <div class="max-w-xs space-y-1">
        <label class="text-sm text-gray-300">انتخاب تاریخ</label>
        <input
          v-model="selectedDate"
          type="date"
          :min="today"
          dir="ltr"
          class="w-full px-3 py-2 rounded-lg bg-primary-dark border border-white/20 text-white"
        />
      </div>

      <div v-if="slotsLoading" class="text-sm animate-pulse">
        در حال دریافت زمان‌های خالی...
      </div>

      <div
        v-else-if="availableRes?.isSuccess === false"
        class="text-sm text-red-400"
      >
        {{ availableRes.message }}
      </div>

      <div v-else-if="!slots.length" class="text-sm text-gray-300">
        پزشک در این تاریخ نوبت فعال ندارد.
      </div>

      <div v-else class="flex flex-wrap gap-2">
        <button
          v-for="slot in slots"
          :key="slot.time"
          type="button"
          dir="ltr"
          class="px-4 py-2 rounded-md text-sm border transition-colors"
          :disabled="!slot.isAvailable"
          :class="
            !slot.isAvailable
              ? 'opacity-40 cursor-not-allowed border-white/10 line-through'
              : selectedTime === slot.time
                ? 'bg-primary border-primary text-white font-bold'
                : 'border-white/20 hover:border-primary'
          "
          @click="selectedTime = slot.time"
        >
          {{ slot.time }}
        </button>
      </div>

      <div class="space-y-1 max-w-lg">
        <label class="text-sm text-gray-300">توضیحات (اختیاری)</label>
        <textarea
          v-model="description"
          rows="2"
          maxlength="500"
          placeholder="علت مراجعه یا توضیحات تکمیلی..."
          class="w-full px-3 py-2 rounded-lg bg-primary-dark border border-white/20 text-white"
        />
      </div>

      <p v-if="bookingMessage" class="text-sm text-green-400">
        {{ bookingMessage }}
      </p>
      <p v-if="bookingError" class="text-sm text-red-400">
        {{ bookingError }}
        <NuxtLink
          v-if="bookingError.includes('پروفایل')"
          to="/user/profile"
          class="underline mr-2"
        >
          تکمیل پروفایل
        </NuxtLink>
      </p>

      <div class="flex items-center gap-3">
        <button
          type="button"
          class="px-6 py-2.5 rounded-lg bg-primary hover:bg-primary/80 font-medium disabled:opacity-50"
          :disabled="createReservation.isPending.value || (!!authUser && !selectedTime)"
          @click="bookHandler"
        >
          {{
            !authUser
              ? 'ورود برای رزرو نوبت'
              : createReservation.isPending.value
                ? 'در حال ثبت...'
                : 'ثبت نوبت'
          }}
        </button>
        <span
          v-if="authUser && authUser.role !== 'user'"
          class="text-xs text-yellow-300"
        >
          رزرو نوبت فقط با حساب کاربری بیمار مجاز است.
        </span>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-xl font-bold">نظرات بیماران ({{ doctor.commentsCount }})</h2>

      <div v-if="!doctor.comments.length" class="text-sm text-gray-300">
        هنوز نظری ثبت نشده است.
      </div>

      <div v-else class="grid gap-3">
        <div
          v-for="item in doctor.comments"
          :key="item._id"
          class="p-4 rounded-lg bg-white/10 border border-white/10 space-y-2"
        >
          <div class="flex items-center justify-between text-sm">
            <span class="font-semibold">{{ fullName(item.userId) }}</span>
            <span class="text-yellow-300 font-bold">{{ item.rating }} / 5</span>
          </div>
          <p v-if="item.comment" class="text-sm text-gray-200">
            {{ item.comment }}
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
