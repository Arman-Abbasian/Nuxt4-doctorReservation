<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { useEditUserProfile } from '~/composables/api/user/mutations/useEditUserProfile'
import { useUserProfileQuery } from '~/composables/api/user/queries/useUserProfileQuery'
import type { ApiResponse } from '~~/shared/types/types'
import type { UserProfileType } from '~~/shared/types/user'

const { data: initialProfile } = await useFetch<ApiResponse<UserProfileType>>(
  '/api/user/profile',
  {
    key: 'user-profile',
  },
)

const { data: profileRes } = useUserProfileQuery(initialProfile.value)
const editProfile = useEditUserProfile()

const saveMessage = ref('')
const saveError = ref('')

const schema = toTypedSchema(
  z.object({
    firstName: z
      .string()
      .min(2, 'نام باید حداقل ۲ کاراکتر باشد')
      .max(50, 'نام باید حداکثر ۵۰ کاراکتر باشد'),
    lastName: z
      .string()
      .min(2, 'نام خانوادگی باید حداقل ۲ کاراکتر باشد')
      .max(50, 'نام خانوادگی باید حداکثر ۵۰ کاراکتر باشد'),
  }),
)

const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
})

const { value: firstName, errorMessage: firstNameError } =
  useField<string>('firstName')
const { value: lastName, errorMessage: lastNameError } =
  useField<string>('lastName')

watch(
  () => profileRes.value?.data,
  (data) => {
    if (!data) return
    resetForm({
      values: {
        firstName: data.firstName ?? '',
        lastName: data.lastName ?? '',
      },
    })
  },
  { immediate: true },
)

const onSubmit = handleSubmit(async (values) => {
  if (editProfile.isPending.value) return
  saveMessage.value = ''
  saveError.value = ''

  try {
    await editProfile.mutateAsync(values)
    saveMessage.value = 'پروفایل با موفقیت ذخیره شد.'
  } catch (err: any) {
    saveError.value = err?.data?.message || 'خطا در ذخیره پروفایل'
  }
})
</script>

<template>
  <form @submit.prevent="onSubmit" class="p-6 max-w-md space-y-6">
    <h1 class="text-2xl font-bold">پروفایل من</h1>

    <TitleText
      :text="profileRes?.data?.mobile"
      title="شماره موبایل"
    />

    <InputComp v-model="firstName" label="نام" :error="firstNameError">
      <Icon name="lucide:user" size="20px" />
    </InputComp>

    <InputComp v-model="lastName" label="نام خانوادگی" :error="lastNameError">
      <Icon name="lucide:user" size="20px" />
    </InputComp>

    <p v-if="saveMessage" class="text-sm text-green-400">{{ saveMessage }}</p>
    <p v-if="saveError" class="text-sm text-red-400">{{ saveError }}</p>

    <ButtonComp
      @click="onSubmit"
      :loading="editProfile.isPending.value"
      :disabled="editProfile.isPending.value"
    />
  </form>
</template>
