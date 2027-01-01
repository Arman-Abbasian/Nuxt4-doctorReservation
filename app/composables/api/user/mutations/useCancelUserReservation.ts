import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { ApiResponse } from '~~/shared/types/types'
import { USER_RESERVATIONS_QUERY_KEY } from '../queries/useUserReservationsQuery'

export const useCancelUserReservation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (reservationId: string) => {
      return $fetch<ApiResponse<null>>(
        `/api/user/reservations/${reservationId}/cancel`,
        {
          method: 'PATCH',
        },
      )
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_RESERVATIONS_QUERY_KEY,
      })
    },
  })
}
