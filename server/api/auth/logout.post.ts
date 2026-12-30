import { deleteCookie, getCookie } from 'h3'
import { User } from '~~/server/model/User'
import { successResponse, errorResponse } from '~~/server/utils/response'

export default defineEventHandler(async (event) => {
  try {
    const refreshToken = getCookie(event, 'refreshToken')

    if (refreshToken) {
      await User.updateOne({ refreshToken }, { $unset: { refreshToken: 1 } })
    }

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
    }

    deleteCookie(event, 'accessToken', cookieOptions)
    deleteCookie(event, 'refreshToken', cookieOptions)

    return successResponse(event, 200, 'خروج با موفقیت انجام شد')
  } catch (err: any) {
    return errorResponse(event, 500, 'خطای سرور', err?.message)
  }
})
