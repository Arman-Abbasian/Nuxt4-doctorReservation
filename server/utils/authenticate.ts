import { getCookie } from 'h3'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { errorResponse } from './response'
import { User } from '../model/User'

export async function authenticateMiddleware(event: any) {
  const config = useRuntimeConfig()
  const token = getCookie(event, 'accessToken')

  if (!token) {
    return {
      ok: false as const,
      response: errorResponse(event, 401, 'توکن وجود ندارد'),
    }
  }

  let decoded: any

  try {
    decoded = jwt.verify(token, config.jWTSecret as string)
  } catch {
    return {
      ok: false as const,
      response: errorResponse(event, 401, 'توکن نامعتبر یا منقضی شده است'),
    }
  }

  if (!decoded?.userId || !mongoose.Types.ObjectId.isValid(decoded.userId)) {
    return {
      ok: false as const,
      response: errorResponse(event, 401, 'شناسه کاربر نامعتبر است'),
    }
  }

  const user = await User.findById(decoded.userId).select('role isActive').lean()

  if (!user) {
    return {
      ok: false as const,
      response: errorResponse(event, 401, 'کاربر یافت نشد'),
    }
  }

  if (!user.isActive) {
    return {
      ok: false as const,
      response: errorResponse(event, 403, 'حساب کاربری شما غیرفعال است'),
    }
  }

  event.context.user = {
    userId: decoded.userId,
    role: user.role,
  }

  return {
    ok: true as const,
  }
}
