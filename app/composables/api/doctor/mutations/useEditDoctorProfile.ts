import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { EditDoctorProfileType } from '~~/shared/types/doctor'
import { DOCTOR_PROFILE_QUERY_KEY } from '../queries/useDoctorProfileQuery'

export const useEditDoctorProfile = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      firstName,
      lastName,
      bio,
      visitPrice,
      specialty,
    }: EditDoctorProfileType) => {
      return $fetch<ApiResponse<null>>(`/api/doctor/profile`, {
        method: 'PATCH',
        body: { firstName, lastName, bio, visitPrice, specialty },
      })
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: DOCTOR_PROFILE_QUERY_KEY,
      })
    },
  })
}
