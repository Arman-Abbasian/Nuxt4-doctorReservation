import { useQuery } from '@tanstack/vue-query'
import type { DoctorType, GetDoctorProfileType } from '~~/shared/types/doctor'

export const DOCTOR_PROFILE_QUERY_KEY = ['doctor-profile-query']

export const useDoctorProfileQuery = (
  initialData?: ApiResponse<GetDoctorProfileType> | undefined,
) => {
  return useQuery({
    queryKey: DOCTOR_PROFILE_QUERY_KEY,
    queryFn: () =>
      $fetch<ApiResponse<GetDoctorProfileType>>('/api/doctor/profile'),
    initialData: initialData ?? undefined,
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })
}
