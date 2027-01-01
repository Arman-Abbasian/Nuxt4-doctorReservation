import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { ApiResponse } from '~~/shared/types/types'

export const useCreateReservation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: {
      doctorId: string
      date: string
      time: string
      description?: string
    }) => {
      return $fetch<ApiResponse<any>>('/api/user/reservations', {
        method: 'POST',
        body: payload,
      })
    },

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['available-times', variables.doctorId, variables.date],
      })
      queryClient.invalidateQueries({
        queryKey: ['user-reservations'],
      })
    },
  })
}
