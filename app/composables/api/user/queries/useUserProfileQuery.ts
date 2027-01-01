import { useQuery } from '@tanstack/vue-query'
import type { ApiResponse } from '~~/shared/types/types'
import type { UserProfileType } from '~~/shared/types/user'

export const USER_PROFILE_QUERY_KEY = ['user-profile']

export const useUserProfileQuery = (
  initialData?: ApiResponse<UserProfileType> | null,
) => {
  return useQuery({
    queryKey: USER_PROFILE_QUERY_KEY,
    queryFn: () => $fetch<ApiResponse<UserProfileType>>('/api/user/profile'),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: false,
  })
}
