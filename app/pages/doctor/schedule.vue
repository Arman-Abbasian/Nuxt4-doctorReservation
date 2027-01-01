<script setup lang="ts">
import { useUpdateDoctorSchedule } from '~/composables/api/doctor/mutations/useUpdateDoctorSchedule'
import { useDoctorScheduleQuery } from '~/composables/api/doctor/queries/useDoctorScheduleQuery'
import type { DoctorWorkTime, WeekDay } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

const days: { key: WeekDay; label: string }[] = [
  { key: 'saturday', label: 'شنبه' },
  { key: 'sunday', label: 'یکشنبه' },
  { key: 'monday', label: 'دوشنبه' },
  { key: 'tuesday', label: 'سه‌شنبه' },
  { key: 'wednesday', label: 'چهارشنبه' },
  { key: 'thursday', label: 'پنج‌شنبه' },
  { key: 'friday', label: 'جمعه' },
]

const { data: initialSchedule } = await useFetch<ApiResponse<DoctorWorkTime[]>>(
  '/api/doctor/schedule',
  {
    key: 'doctor-schedule',
  },
)

const { data: scheduleRes } = useDoctorScheduleQuery(initialSchedule.value)
const updateSchedule = useUpdateDoctorSchedule()

const formMap = reactive<Record<WeekDay, { start: string; end: string }>>({
  saturday: { start: '', end: '' },
  sunday: { start: '', end: '' },
  monday: { start: '', end: '' },
  tuesday: { start: '', end: '' },
  wednesday: { start: '', end: '' },
  thursday: { start: '', end: '' },
  friday: { start: '', end: '' },
})

const savingDay = ref<WeekDay | null>(null)
const feedback = reactive<Record<string, { type: 'ok' | 'err'; text: string }>>(
  {},
)

watch(
  () => scheduleRes.value?.data,
  (list) => {
    if (!list) return
    for (const item of list) {
      if (item.day && formMap[item.day]) {
        formMap[item.day].start = item.start ?? ''
        formMap[item.day].end = item.end ?? ''
      }
    }
  },
  { immediate: true },
)

const saveDay = async (day: WeekDay) => {
  const { start, end } = formMap[day]
  if (!start || !end) {
    feedback[day] = { type: 'err', text: 'ساعت شروع و پایان الزامی است.' }
    return
  }

  savingDay.value = day
  delete feedback[day]

  try {
    await updateSchedule.mutateAsync({ day, start, end })
    feedback[day] = { type: 'ok', text: 'ذخیره شد.' }
  } catch (err: any) {
    feedback[day] = {
      type: 'err',
      text: err?.data?.error?.[0]?.message || err?.data?.message || 'خطا در ذخیره',
    }
  } finally {
    savingDay.value = null
  }
}
</script>

<template>
  <div class="p-6 space-y-6 max-w-2xl">
    <div>
      <h1 class="text-2xl font-bold">برنامه کاری هفتگی</h1>
      <p class="text-sm text-gray-300 mt-1">
        ساعت شروع و پایان هر روز را با فرمت 24 ساعته (مثل 09:00 تا 17:00) تنظیم
        کنید. اسلات‌های نوبت‌دهی به‌صورت خودکار ۳۰ دقیقه‌ای ساخته می‌شوند.
      </p>
    </div>

    <div class="space-y-3">
      <div
        v-for="day in days"
        :key="day.key"
        class="p-4 rounded-lg bg-white/10 border border-white/10 flex flex-wrap items-center gap-4"
      >
        <div class="w-24 font-medium">{{ day.label }}</div>

        <label class="flex items-center gap-2 text-sm">
          <span class="text-gray-300">شروع:</span>
          <input
            v-model="formMap[day.key].start"
            type="time"
            dir="ltr"
            class="px-2 py-1.5 rounded-md bg-primary-dark border border-white/20 text-white"
          />
        </label>

        <label class="flex items-center gap-2 text-sm">
          <span class="text-gray-300">پایان:</span>
          <input
            v-model="formMap[day.key].end"
            type="time"
            dir="ltr"
            class="px-2 py-1.5 rounded-md bg-primary-dark border border-white/20 text-white"
          />
        </label>

        <button
          type="button"
          class="px-4 py-1.5 rounded-md bg-primary hover:bg-primary/80 text-sm disabled:opacity-50"
          :disabled="savingDay === day.key"
          @click="saveDay(day.key)"
        >
          {{ savingDay === day.key ? 'در حال ذخیره...' : 'ذخیره' }}
        </button>

        <span
          v-if="feedback[day.key]"
          class="text-xs"
          :class="
            feedback[day.key]?.type === 'ok' ? 'text-green-400' : 'text-red-400'
          "
        >
          {{ feedback[day.key]?.text }}
        </span>
      </div>
    </div>
  </div>
</template>
