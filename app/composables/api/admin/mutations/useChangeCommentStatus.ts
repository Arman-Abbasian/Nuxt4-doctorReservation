import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { CommentStatus } from '~~/shared/types/admin'
import type { ApiResponse } from '~~/shared/types/types'
import { ADMIN_COMMENTS_QUERY_KEY } from '../queries/useAdminCommentsQuery'

export const useChangeCommentStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      commentId,
      status,
    }: {
      commentId: string
      status: CommentStatus
    }) => {
      return $fetch<ApiResponse<null>>(`/api/comment/${commentId}`, {
        method: 'PUT',
        body: { status },
      })
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_COMMENTS_QUERY_KEY,
      })
    },
  })
}
