import type { AuthUser } from '~~/shared/types/auth'
import type { ApiResponse } from '~~/shared/types/types'

const ROLE_HOME: Record<AuthUser['role'], string> = {
  admin: '/admin',
  doctor: '/doctor',
  user: '/user',
}

export default defineNuxtRouteMiddleware(async () => {
  const authUser = useState<AuthUser | null>('auth-user', () => null)

  try {
    const headers = import.meta.server
      ? useRequestHeaders(['cookie'])
      : undefined
    const res = await $fetch<ApiResponse<AuthUser>>('/api/auth/me', {
      headers,
    })

    if (res.isSuccess && res.data) {
      authUser.value = res.data
      return navigateTo(ROLE_HOME[res.data.role] || '/')
    }
  } catch {
    authUser.value = null
  }
})
