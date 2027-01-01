import type { AuthUser } from '~~/shared/types/auth'
import type { ApiResponse } from '~~/shared/types/types'

const ROLE_HOME: Record<AuthUser['role'], string> = {
  admin: '/admin',
  doctor: '/doctor',
  user: '/user',
}

export default defineNuxtRouteMiddleware(async (to) => {
  const authUser = useState<AuthUser | null>('auth-user', () => null)

  try {
    const headers = import.meta.server
      ? useRequestHeaders(['cookie'])
      : undefined
    const res = await $fetch<ApiResponse<AuthUser>>('/api/auth/me', {
      headers,
    })

    if (!res.isSuccess || !res.data) {
      authUser.value = null
      return navigateTo('/auth')
    }

    authUser.value = res.data

    const requiredRole = to.meta.role as AuthUser['role'] | undefined
    if (requiredRole && res.data.role !== requiredRole) {
      return navigateTo(ROLE_HOME[res.data.role] || '/')
    }
  } catch {
    authUser.value = null
    return navigateTo('/auth')
  }
})
