import { useQuery } from '@tanstack/vue-query'
import type { AdminCommentType } from '~~/shared/types/admin'
import type { ApiResponse } from '~~/shared/types/types'

export const ADMIN_COMMENTS_QUERY_KEY = ['admin-comments-list']

export const useAdminCommentsQuery = (
  initialData?: ApiResponse<AdminCommentType[]> | null,
) => {
  return useQuery({
    queryKey: ADMIN_COMMENTS_QUERY_KEY,
    queryFn: () => $fetch<ApiResponse<AdminCommentType[]>>('/api/comment'),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  })
}
