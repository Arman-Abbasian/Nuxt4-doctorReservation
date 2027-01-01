import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { UpdateSchedulePayload } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'
import { DOCTOR_SCHEDULE_QUERY_KEY } from '../queries/useDoctorScheduleQuery'

export const useUpdateDoctorSchedule = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateSchedulePayload) => {
      return $fetch<ApiResponse<null>>('/api/doctor/schedule', {
        method: 'PUT',
        body: payload,
      })
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: DOCTOR_SCHEDULE_QUERY_KEY,
      })
    },
  })
}
