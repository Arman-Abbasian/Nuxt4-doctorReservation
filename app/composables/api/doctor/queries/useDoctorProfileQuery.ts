import { useQuery } from '@tanstack/vue-query'
import type { DoctorType } from '~~/shared/types/doctor'

export const DOCTOR_PROFILE_QUERY_KEY = ['doctor-profile-query']

export const useDoctorProfileQuery = (
  initialData?: ApiResponse<DoctorType[]> | undefined,
) => {
  return useQuery({
    queryKey: DOCTOR_PROFILE_QUERY_KEY,
    queryFn: () => $fetch<ApiResponse<DoctorType[]>>('/api/doctor/profile'),
    initialData: initialData ?? undefined,
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })
}
