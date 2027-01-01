import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { AuthUser } from '~~/shared/types/auth'
import type { ApiResponse } from '~~/shared/types/types'
import { USER_PROFILE_QUERY_KEY } from '../queries/useUserProfileQuery'

export const useEditUserProfile = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { firstName?: string; lastName?: string }) => {
      return $fetch<
        ApiResponse<{
          firstName: string | null
          lastName: string | null
          mobile: string
          isProfileCompleted: boolean
        }>
      >('/api/user/profile', {
        method: 'PATCH',
        body: payload,
      })
    },

    onSuccess: (res) => {
      queryClient.invalidateQueries({
        queryKey: USER_PROFILE_QUERY_KEY,
      })

      const authUser = useState<AuthUser | null>('auth-user')
      if (authUser.value && res?.data) {
        authUser.value = {
          ...authUser.value,
          firstName: res.data.firstName,
          lastName: res.data.lastName,
          isProfileCompleted: res.data.isProfileCompleted,
        }
      }
    },
  })
}
