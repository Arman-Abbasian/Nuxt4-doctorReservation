import { User } from '~~/server/model/User'
import { successResponse, errorResponse } from '~~/server/utils/response'

export default defineEventHandler(async (event) => {
  try {
    const userId = event.context.user?.userId

    const user = await User.findById(userId)
      .select('firstName lastName mobile role isProfileCompleted createdAt updatedAt')
      .lean()

    if (!user) {
      return errorResponse(event, 404, 'کاربر یافت نشد')
    }

    return successResponse(event, 200, 'پروفایل کاربر', user)
  } catch (err: any) {
    return errorResponse(event, 500, 'خطا در دریافت پروفایل', err?.message)
  }
})
