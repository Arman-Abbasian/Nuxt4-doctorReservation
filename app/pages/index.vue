<script setup lang="ts">
import { useGlobalSpecialtiesQuery } from '~/composables/api/global/queries/useGlobalSpecialtiesQuery'
import type { PublicSpecialtyType } from '~~/shared/types/specialty'
import type { ApiResponse } from '~~/shared/types/types'

const searchTerm = ref('')

const { data: initialSpecialties } = await useFetch<
  ApiResponse<PublicSpecialtyType[]>
>('/api/global/specialties', {
  key: 'global-specialties-list',
})

const { data: specialtiesRes } = useGlobalSpecialtiesQuery(
  initialSpecialties.value,
)
const specialties = computed(() => specialtiesRes.value?.data ?? [])

const handleSearch = () => {
  const q = searchTerm.value.trim()
  navigateTo(q ? `/doctors?search=${encodeURIComponent(q)}` : '/doctors')
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-6 py-12 space-y-12">
    <section class="text-center space-y-6">
      <h1 class="text-3xl md:text-4xl font-bold">
        نوبت‌دهی آنلاین پزشکان
      </h1>
      <p class="text-gray-300 max-w-xl mx-auto">
        پزشک مورد نظر خود را بر اساس تخصص یا نام جستجو کنید و زمان خالی را
        به‌صورت آنلاین رزرو کنید.
      </p>

      <form
        class="flex flex-wrap justify-center gap-3 max-w-lg mx-auto"
        @submit.prevent="handleSearch"
      >
        <input
          v-model="searchTerm"
          type="text"
          placeholder="نام یا نام خانوادگی پزشک..."
          class="flex-1 min-w-[220px] px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-primary"
        />
        <button
          type="submit"
          class="px-6 py-2.5 rounded-lg bg-primary hover:bg-primary/80 font-medium"
        >
          جستجو
        </button>
      </form>
    </section>

    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold">تخصص‌ها</h2>
        <NuxtLink to="/doctors" class="text-sm text-blue-300 hover:underline">
          مشاهده همه پزشکان
        </NuxtLink>
      </div>

      <div v-if="!specialties.length" class="text-gray-400 text-sm">
        هنوز تخصصی ثبت نشده است.
      </div>

      <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        <NuxtLink
          v-for="item in specialties"
          :key="item._id"
          :to="`/doctors?specialty=${item.slug}`"
          class="p-4 rounded-lg bg-white/10 border border-white/10 hover:border-primary transition-colors text-center space-y-1"
        >
          <p class="font-semibold">{{ item.persianName }}</p>
          <p class="text-xs text-gray-300">{{ item.englishName }}</p>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
