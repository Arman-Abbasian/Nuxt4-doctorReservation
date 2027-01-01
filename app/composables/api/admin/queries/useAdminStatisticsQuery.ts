import { useQuery } from '@tanstack/vue-query'
import type { AdminStatisticsType } from '~~/shared/types/admin'
import type { ApiResponse } from '~~/shared/types/types'

export const ADMIN_STATISTICS_QUERY_KEY = ['admin-statistics']

export const useAdminStatisticsQuery = (
  initialData?: ApiResponse<AdminStatisticsType> | null,
) => {
  return useQuery({
    queryKey: ADMIN_STATISTICS_QUERY_KEY,
    queryFn: () =>
      $fetch<ApiResponse<AdminStatisticsType>>('/api/admin/statistics'),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  })
}
