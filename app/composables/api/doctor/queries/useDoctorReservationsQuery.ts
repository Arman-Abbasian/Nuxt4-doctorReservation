import { useQuery } from '@tanstack/vue-query'
import type { DoctorReservationType } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

export const DOCTOR_RESERVATIONS_QUERY_KEY = ['doctor-reservations']

export const useDoctorReservationsQuery = (
  initialData?: ApiResponse<DoctorReservationType[]> | null,
) => {
  return useQuery({
    queryKey: DOCTOR_RESERVATIONS_QUERY_KEY,
    queryFn: () =>
      $fetch<ApiResponse<DoctorReservationType[]>>('/api/doctor/reservations'),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  })
}
