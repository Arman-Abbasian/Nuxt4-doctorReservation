<script setup lang="ts">
import { useForm, useField } from 'vee-validate'
import { z } from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { slugRegex } from '~~/shared/constant/regex'
import { useAddSpecialty } from '~/composables/api/admin/mutations/useAddSpecialty'
import { useEditSpecialty } from '~/composables/api/admin/mutations/useEditSpecialty'
import type { EditType } from './index.vue'

//props
const props = defineProps<{
  editItem: null | EditType
}>()

const emit = defineEmits(['done'])

//schema
const schema = toTypedSchema(
  z.object({
    persianName: z
      .string()
      .min(2, 'حداقل 2 کاراکتر وارد کنید')
      .max(50, 'حداکثر 50 کاراکتر وارد کنید'),
    englishName: z
      .string()
      .min(2, 'حداقل 2 کاراکتر وارد کنید')
      .max(50, 'حداکثر 50 کاراکتر وارد کنید'),
    slug: z
      .string()
      .regex(slugRegex, 'اسلاگ می تواند فقط شامل حروف انگلیسی و - باشد'),
  }),
)

//hooks
const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
})
const { value: persianName, errorMessage: persianNameErrorMessage } =
  useField<string>('persianName')

const { value: englishName, errorMessage: englishNameErrorMessage } =
  useField<string>('englishName')

const { value: slug, errorMessage: slugErrorMessage } = useField<string>('slug')

//watch
watch(
  () => props.editItem,
  (value) => {
    if (value) {
      resetForm({
        values: {
          persianName: value.persianName,
          englishName: value.englishName,
          slug: value.slug,
        },
      })
    } else {
      resetForm()
    }
  },
  { immediate: true },
)

//API
const AddSpecialty = useAddSpecialty()
const EditSpecialty = useEditSpecialty()

const isSubmitting = computed(
  () => AddSpecialty.isPending.value || EditSpecialty.isPending.value,
)

//handlers
const onSubmit = handleSubmit(async (values) => {
  if (isSubmitting.value) return
  try {
    if (props.editItem) {
      await EditSpecialty.mutateAsync({
        id: props.editItem._id,
        ...values,
      })
      emit('done')
    } else {
      await AddSpecialty.mutateAsync(values)
    }
    resetForm()
  } catch (error) {
    console.log(error)
  }
})

const cancelEdit = () => {
  resetForm()
  emit('done')
}
</script>

<template>
  <form @submit.prevent="onSubmit" class="flex flex-col gap-4 w-full">
    <div class="max-w-md flex flex-col gap-6">
      <InputComp
        v-model="persianName"
        label="نام فارسی"
        placeholder="قلب و عروق"
        :error="persianNameErrorMessage"
      >
        <Icon name="lucide:letter-text" size="24px" />
      </InputComp>
      <InputComp
        v-model="englishName"
        label="نام انگلیسی"
        placeholder="Cardiologist"
        :error="englishNameErrorMessage"
        dir="ltr"
      >
        <Icon name="lucide:letter-text" size="24px" />
      </InputComp>

      <InputComp
        v-model="slug"
        label="اسلاگ"
        placeholder="Cardiologist-specialty"
        :error="slugErrorMessage"
        dir="ltr"
      >
        <Icon name="lucide:letter-text" size="24px" />
      </InputComp>

      <div class="flex items-center gap-3">
        <ButtonComp
          @click="onSubmit"
          :loading="isSubmitting"
          :disabled="isSubmitting"
        />
        <button
          v-if="editItem"
          type="button"
          class="px-4 py-2 rounded-lg border border-secondary text-sm"
          @click="cancelEdit"
        >
          انصراف
        </button>
      </div>
    </div>
  </form>
</template>
