import { useQuery } from '@tanstack/vue-query'
import type { PublicDoctorType } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

export const useGlobalDoctorsQuery = (
  filters: Ref<{ specialty?: string; search?: string }>,
  initialData?: ApiResponse<PublicDoctorType[]> | null,
) => {
  return useQuery({
    queryKey: computed(() => ['global-doctors', filters.value]),
    queryFn: () =>
      $fetch<ApiResponse<PublicDoctorType[]>>('/api/global/doctors', {
        query: {
          specialty: filters.value.specialty || undefined,
          search: filters.value.search || undefined,
        },
      }),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  })
}
