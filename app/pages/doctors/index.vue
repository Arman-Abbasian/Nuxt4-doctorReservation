<script setup lang="ts">
import { useGlobalDoctorsQuery } from '~/composables/api/global/queries/useGlobalDoctorsQuery'
import { useGlobalSpecialtiesQuery } from '~/composables/api/global/queries/useGlobalSpecialtiesQuery'
import type { PublicDoctorType } from '~~/shared/types/doctor'
import type { PublicSpecialtyType } from '~~/shared/types/specialty'
import type { ApiResponse } from '~~/shared/types/types'

const route = useRoute()

const filters = ref({
  specialty: (route.query.specialty as string) || '',
  search: (route.query.search as string) || '',
})

const [{ data: initialSpecialties }, { data: initialDoctors }] =
  await Promise.all([
    useFetch<ApiResponse<PublicSpecialtyType[]>>('/api/global/specialties', {
      key: 'global-specialties-list',
    }),
    useFetch<ApiResponse<PublicDoctorType[]>>('/api/global/doctors', {
      key: 'global-doctors-initial',
      query: {
        specialty: filters.value.specialty || undefined,
        search: filters.value.search || undefined,
      },
    }),
  ])

const { data: specialtiesRes } = useGlobalSpecialtiesQuery(
  initialSpecialties.value,
)
const { data: doctorsRes, isFetching } = useGlobalDoctorsQuery(
  filters,
  initialDoctors.value,
)

const specialtyOptions = computed(() => [
  { label: 'همه تخصص‌ها', value: '' },
  ...(specialtiesRes.value?.data ?? []).map((s) => ({
    label: s.persianName,
    value: s.slug,
  })),
])

const doctors = computed(() => doctorsRes.value?.data ?? [])

const formatPrice = (price?: number) => {
  if (!price) return 'تعیین نشده'
  return `${new Intl.NumberFormat('fa-IR').format(price)} تومان`
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-6 py-8 space-y-6">
    <h1 class="text-2xl font-bold">لیست پزشکان</h1>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
      <InputComp
        v-model="filters.search"
        label="جستجو بر اساس نام"
        placeholder="نام پزشک..."
      >
        <Icon name="lucide:search" size="18px" />
      </InputComp>

      <DropDownComp
        v-model="filters.specialty"
        label="تخصص"
        placeholder="همه تخصص‌ها"
        :options="specialtyOptions"
      />
    </div>

    <div v-if="isFetching && !doctors.length" class="animate-pulse">
      در حال بارگذاری...
    </div>

    <div v-else-if="!doctors.length" class="text-gray-300">
      پزشکی با این مشخصات یافت نشد.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <NuxtLink
        v-for="doc in doctors"
        :key="doc._id"
        :to="`/doctors/${doc._id}`"
        class="p-5 rounded-lg bg-white/10 border border-white/10 hover:border-primary transition-colors space-y-2"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold">
              دکتر {{ doc.firstName }} {{ doc.lastName }}
            </h2>
            <p class="text-sm text-blue-300">
              {{ doc.doctorInfo?.specialty?.persianName || 'تخصص نامشخص' }}
            </p>
          </div>
          <span class="text-sm text-yellow-300 font-semibold">
            {{ doc.averageRating || '—' }} ★ ({{ doc.commentsCount }})
          </span>
        </div>

        <p v-if="doc.doctorInfo?.bio" class="text-sm text-gray-300 line-clamp-2">
          {{ doc.doctorInfo.bio }}
        </p>

        <p class="text-sm text-gray-200">
          هزینه ویزیت: {{ formatPrice(doc.doctorInfo?.visitPrice) }}
        </p>
      </NuxtLink>
    </div>
  </div>
</template>
