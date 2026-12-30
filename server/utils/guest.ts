import { getCookie } from 'h3'
import jwt from 'jsonwebtoken'
import { errorResponse } from './response'

export async function guestMiddleware(event: any) {
  const config = useRuntimeConfig()
  const token = getCookie(event, 'accessToken')

  if (!token) {
    return { ok: true as const }
  }

  try {
    jwt.verify(token, config.jWTSecret as string)
    return {
      ok: false as const,
      response: errorResponse(event, 400, 'شما قبلاً وارد شده‌اید'),
    }
  } catch {
    return { ok: true as const }
  }
}
