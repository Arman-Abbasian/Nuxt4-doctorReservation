import { useQuery } from '@tanstack/vue-query'
import type { DoctorCommentType } from '~~/shared/types/doctor'
import type { ApiResponse } from '~~/shared/types/types'

export const DOCTOR_COMMENTS_QUERY_KEY = ['doctor-comments']

export const useDoctorCommentsQuery = (
  initialData?: ApiResponse<DoctorCommentType[]> | null,
) => {
  return useQuery({
    queryKey: DOCTOR_COMMENTS_QUERY_KEY,
    queryFn: () =>
      $fetch<ApiResponse<DoctorCommentType[]>>('/api/doctor/comments'),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  })
}
