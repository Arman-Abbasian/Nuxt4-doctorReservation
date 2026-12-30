import { deleteCookie, getCookie, setCookie } from 'h3'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { User } from '~~/server/model/User'
import { successResponse, errorResponse } from '~~/server/utils/response'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  }

  const clearAuthCookies = () => {
    deleteCookie(event, 'accessToken', cookieOptions)
    deleteCookie(event, 'refreshToken', cookieOptions)
  }

  try {
    const refreshToken = getCookie(event, 'refreshToken')

    if (!refreshToken) {
      return errorResponse(event, 401, 'رفرش توکن وجود ندارد')
    }

    let decoded: any
    try {
      decoded = jwt.verify(refreshToken, config.refreshSecret as string)
    } catch {
      clearAuthCookies()
      return errorResponse(event, 401, 'رفرش توکن نامعتبر یا منقضی شده است')
    }

    if (!decoded?.userId || !mongoose.Types.ObjectId.isValid(decoded.userId)) {
      clearAuthCookies()
      return errorResponse(event, 401, 'شناسه کاربر نامعتبر است')
    }

    const user = await User.findById(decoded.userId)

    if (!user || user.refreshToken !== refreshToken) {
      clearAuthCookies()
      return errorResponse(event, 401, 'رفرش توکن معتبر نیست')
    }

    if (!user.isActive) {
      user.refreshToken = undefined
      await user.save()
      clearAuthCookies()
      return errorResponse(event, 403, 'حساب کاربری شما غیرفعال است')
    }

    const newAccessToken = generateAccessToken(user)
    const newRefreshToken = generateRefreshToken(user)

    user.refreshToken = newRefreshToken
    await user.save()

    setCookie(event, 'accessToken', newAccessToken, {
      ...cookieOptions,
      maxAge: 60 * 60,
    })

    setCookie(event, 'refreshToken', newRefreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60,
    })

    return successResponse(event, 200, 'توکن با موفقیت تمدید شد')
  } catch (err: any) {
    return errorResponse(event, 500, 'خطای سرور', err?.message)
  }
})
