import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { ApiResponse } from '~~/shared/types/types'
import type { AddCommentPayload } from '~~/shared/types/user'
import { USER_RESERVATIONS_QUERY_KEY } from '../../user/queries/useUserReservationsQuery'

export const useAddComment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: AddCommentPayload) => {
      return $fetch<ApiResponse<null>>('/api/comment', {
        method: 'POST',
        body: payload,
      })
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_RESERVATIONS_QUERY_KEY,
      })
    },
  })
}
