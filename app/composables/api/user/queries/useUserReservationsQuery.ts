import { useQuery } from '@tanstack/vue-query'
import type { ApiResponse } from '~~/shared/types/types'
import type { UserReservationType } from '~~/shared/types/user'

export const USER_RESERVATIONS_QUERY_KEY = ['user-reservations']

export const useUserReservationsQuery = (
  initialData?: ApiResponse<UserReservationType[]> | null,
) => {
  return useQuery({
    queryKey: USER_RESERVATIONS_QUERY_KEY,
    queryFn: () =>
      $fetch<ApiResponse<UserReservationType[]>>('/api/user/reservations'),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  })
}
