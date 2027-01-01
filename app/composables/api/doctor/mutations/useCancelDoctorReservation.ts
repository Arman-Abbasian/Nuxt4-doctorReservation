import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { ApiResponse } from '~~/shared/types/types'
import { DOCTOR_RESERVATIONS_QUERY_KEY } from '../queries/useDoctorReservationsQuery'

export const useCancelDoctorReservation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (reservationId: string) => {
      return $fetch<ApiResponse<null>>(
        `/api/doctor/cancellation/${reservationId}`,
        {
          method: 'PATCH',
        },
      )
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: DOCTOR_RESERVATIONS_QUERY_KEY,
      })
    },
  })
}
