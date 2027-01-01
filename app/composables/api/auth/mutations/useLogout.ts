import { useMutation } from '@tanstack/vue-query'
import type { AuthUser } from '~~/shared/types/auth'
import type { ApiResponse } from '~~/shared/types/types'

export const useLogout = () => {
  return useMutation({
    mutationFn: () =>
      $fetch<ApiResponse<null>>('/api/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      useState<AuthUser | null>('auth-user').value = null
      navigateTo('/')
    },
  })
}
