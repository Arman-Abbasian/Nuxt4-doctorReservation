import { User } from '~~/server/model/User'
import { checkUserProfileCompletion } from '~~/server/utils/checkUserProfileCompletion'
import { successResponse, errorResponse } from '~~/server/utils/response'
import { updateUserProfileSchema } from '~~/server/validator/userValidator'

export default defineEventHandler(async (event) => {
  const validated = await validateMiddleware(event, updateUserProfileSchema)
  if (!validated.ok) return validated.response

  try {
    const userId = event.context.user?.userId
    const updates = validated.data.body

    const user = await User.findById(userId)

    if (!user) {
      return errorResponse(event, 404, 'کاربر یافت نشد')
    }

    if (updates.firstName !== undefined) {
      user.firstName = updates.firstName
    }

    if (updates.lastName !== undefined) {
      user.lastName = updates.lastName
    }

    user.isProfileCompleted = checkUserProfileCompletion(user)
    await user.save()

    return successResponse(event, 200, 'پروفایل با موفقیت بروزرسانی شد', {
      firstName: user.firstName,
      lastName: user.lastName,
      mobile: user.mobile,
      isProfileCompleted: user.isProfileCompleted,
    })
  } catch (err: any) {
    return errorResponse(event, 500, 'خطا در بروزرسانی پروفایل', err?.message)
  }
})
