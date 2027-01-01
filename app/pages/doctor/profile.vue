<script setup lang="ts">
import { useDoctorProfileQuery } from '~/composables/api/doctor/queries/useDoctorProfileQuery'
import { useGlobalSpecialtiesQuery } from '~/composables/api/global/queries/useGlobalSpecialtiesQuery'
import { toTypedSchema } from '@vee-validate/zod'
import z from 'zod'
import { useEditDoctorProfile } from '~/composables/api/doctor/mutations/useEditDoctorProfile'
import { objectIdRegex } from '../../constants/regex'
import type { GetDoctorProfileType } from '~~/shared/types/doctor'
import type { PublicSpecialtyType } from '~~/shared/types/specialty'
import type { ApiResponse } from '~~/shared/types/types'

//API-SSR
const [{ data: initialDoctorProfile }, { data: initialSpecialties }] =
  await Promise.all([
    useFetch<ApiResponse<GetDoctorProfileType>>('/api/doctor/profile', {
      key: 'doctor-profile',
    }),
    useFetch<ApiResponse<PublicSpecialtyType[]>>('/api/global/specialties', {
      key: 'global-specialties-list',
    }),
  ])

//API-CSR
const { data: doctorProfile } = useDoctorProfileQuery(
  initialDoctorProfile.value ?? undefined,
)
const { data: specialtiesRes } = useGlobalSpecialtiesQuery(
  initialSpecialties.value,
)

const EditDoctorProfile = useEditDoctorProfile()
const saveMessage = ref('')
const saveError = ref('')

const specialtyOptions = computed(() =>
  (specialtiesRes.value?.data ?? []).map((item) => ({
    label: item.persianName,
    value: item._id,
  })),
)

//schema
const schema = toTypedSchema(
  z.object({
    firstName: z
      .string()
      .min(2, 'نام باید حداقل ۲ کاراکتر باشد')
      .max(50, 'نام باید حداکثر 50 کاراکتر باشد')
      .optional(),
    lastName: z
      .string()
      .min(2, 'نام خانوادگی باید حداقل ۲ کاراکتر باشد')
      .max(50, 'نام خانوادگی باید حداکثر 50 کاراکتر باشد')
      .optional(),
    specialty: z
      .string()
      .refine((val) => val === '' || objectIdRegex.test(val), {
        message: 'تخصص معتبر نمی‌باشد',
      })
      .optional(),
    visitPrice: z.coerce
      .number('مبلغ ویزیت باید عدد باشد')
      .positive('قیمت ویزیت باید یک عدد مثبت باشد')
      .optional(),
    bio: z
      .string()
      .max(1000, 'توضیحات پزشک نمی‌تواند بیش از ۱۰۰۰ کاراکتر باشد')
      .optional(),
  }),
)

//hooks
const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
})
const { value: firstName, errorMessage: firstNameErrorMessage } =
  useField<string>('firstName')

const { value: lastName, errorMessage: lastNameErrorMessage } =
  useField<string>('lastName')

const { value: bio, errorMessage: bioErrorMessage } = useField<string>('bio')

const { value: visitPrice, errorMessage: visitPriceErrorMessage } =
  useField<string>('visitPrice')

const { value: specialty, errorMessage: specialtyErrorMessage } =
  useField<string>('specialty')

const onSubmit = handleSubmit(async (values) => {
  if (EditDoctorProfile.isPending.value) return
  saveMessage.value = ''
  saveError.value = ''

  try {
    await EditDoctorProfile.mutateAsync({
      ...values,
      specialty: values.specialty || undefined,
    })
    saveMessage.value = 'پروفایل با موفقیت ذخیره شد.'
  } catch (error: any) {
    saveError.value = error?.data?.message || 'خطا در بروزرسانی پروفایل'
  }
})

watch(
  () => doctorProfile.value?.data,
  (data) => {
    if (!data) return
    resetForm({
      values: {
        firstName: data.firstName ?? '',
        lastName: data.lastName ?? '',
        specialty: data.doctorInfo?.specialty?._id ?? '',
        visitPrice: data.doctorInfo?.visitPrice ?? undefined,
        bio: data.doctorInfo?.bio ?? '',
      },
    })
  },
  { immediate: true },
)

const diffDays = computed(() => {
  const createdAt = doctorProfile.value?.data?.createdAt
  if (!createdAt) return null

  const past = new Date(createdAt)
  const now = new Date()

  const diffMs: number = now.getTime() - past.getTime()
  return Math.floor(diffMs / (1000 * 60 * 60 * 24))
})

const lastUpdateShamsi = computed(() => {
  const updatedAt = doctorProfile?.value?.data?.updatedAt
  if (!updatedAt) return '—'

  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Tehran',
  }).format(new Date(updatedAt))
})
</script>

<template>
  <form @submit.prevent="onSubmit" class="flex flex-col gap-4 w-full p-6">
    <h1 class="text-2xl font-bold mb-2">پروفایل پزشک</h1>

    <div class="max-w-md flex flex-col gap-6">
      <TitleText :text="doctorProfile?.data?.mobile" title="شماره موبایل" />
      <TitleText :text="diffDays?.toString()" title="چند روزه ای " />
      <TitleText :text="lastUpdateShamsi" title="آخرین تغییرات" />

      <InputComp
        v-model="firstName"
        label="نام فارسی"
        :error="firstNameErrorMessage"
      >
        <Icon name="lucide:letter-text" size="24px" />
      </InputComp>
      <InputComp
        v-model="lastName"
        label="نام خانوادگی"
        :error="lastNameErrorMessage"
      >
        <Icon name="lucide:letter-text" size="24px" />
      </InputComp>

      <DropDownComp
        v-model="specialty"
        label="تخصص"
        placeholder="انتخاب تخصص"
        :options="specialtyOptions"
        :error="specialtyErrorMessage"
      />

      <InputComp
        v-model="visitPrice"
        type="number"
        label="مبلغ ویزیت"
        :error="visitPriceErrorMessage"
        dir="ltr"
      >
        <Icon name="lucide:letter-text" size="24px" />
      </InputComp>

      <InputComp
        v-model="bio"
        label="بیوگرافی"
        :error="bioErrorMessage"
        dir="rtl"
      >
        <Icon name="lucide:letter-text" size="24px" />
      </InputComp>

      <p v-if="saveMessage" class="text-sm text-green-400">{{ saveMessage }}</p>
      <p v-if="saveError" class="text-sm text-red-400">{{ saveError }}</p>

      <ButtonComp
        @click="onSubmit"
        :loading="EditDoctorProfile.isPending.value"
        :disabled="EditDoctorProfile.isPending.value"
      />
    </div>
  </form>
</template>
