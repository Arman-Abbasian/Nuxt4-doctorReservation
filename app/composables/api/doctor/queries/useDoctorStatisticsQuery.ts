import { useQuery } from '@tanstack/vue-query'
import type { DoctorStatisticsType } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

export const DOCTOR_STATISTICS_QUERY_KEY = ['doctor-statistics']

export const useDoctorStatisticsQuery = (
  initialData?: ApiResponse<DoctorStatisticsType> | null,
) => {
  return useQuery({
    queryKey: DOCTOR_STATISTICS_QUERY_KEY,
    queryFn: () =>
      $fetch<ApiResponse<DoctorStatisticsType>>('/api/doctor/statistics'),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  })
}
