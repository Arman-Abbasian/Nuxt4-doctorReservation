import { useQuery } from '@tanstack/vue-query'
import type { DoctorWorkTime } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

export const DOCTOR_SCHEDULE_QUERY_KEY = ['doctor-schedule']

export const useDoctorScheduleQuery = (
  initialData?: ApiResponse<DoctorWorkTime[]> | null,
) => {
  return useQuery({
    queryKey: DOCTOR_SCHEDULE_QUERY_KEY,
    queryFn: () =>
      $fetch<ApiResponse<DoctorWorkTime[]>>('/api/doctor/schedule'),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  })
}
