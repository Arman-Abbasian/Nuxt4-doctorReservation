import { useQuery } from '@tanstack/vue-query'
import type {
  AvailableTimesType,
  PublicDoctorDetailType,
} from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

export const useGlobalDoctorDetailQuery = (
  doctorId: string,
  initialData?: ApiResponse<PublicDoctorDetailType> | null,
) => {
  return useQuery({
    queryKey: ['global-doctor-detail', doctorId],
    queryFn: () =>
      $fetch<ApiResponse<PublicDoctorDetailType>>(
        `/api/global/doctors/${doctorId}`,
      ),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  })
}

export const useAvailableTimesQuery = (
  doctorId: string,
  date: Ref<string>,
) => {
  return useQuery({
    queryKey: computed(() => ['available-times', doctorId, date.value]),
    queryFn: () =>
      $fetch<ApiResponse<AvailableTimesType>>(
        `/api/global/doctors/${doctorId}/available-times`,
        {
          query: { date: date.value },
        },
      ),
    enabled: computed(() => Boolean(date.value)),
    staleTime: 1000 * 15,
    refetchOnWindowFocus: false,
  })
}
