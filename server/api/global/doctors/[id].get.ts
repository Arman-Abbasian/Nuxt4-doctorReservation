import { Comment } from '~~/server/model/Comment'
import { User } from '~~/server/model/User'
import { successResponse, errorResponse } from '~~/server/utils/response'
import { objectIdSchema } from '~~/server/validator/generalValidator'

export default defineEventHandler(async (event) => {
  const validated = await validateMiddleware(event, objectIdSchema)
  if (!validated.ok) return validated.response

  try {
    const doctorId = validated.data.params.id

    const doctor = await User.findOne({
      _id: doctorId,
      role: 'doctor',
      isActive: true,
      isProfileCompleted: true,
    })
      .select(
        'firstName lastName doctorInfo.bio doctorInfo.visitPrice doctorInfo.specialty doctorInfo.workTimes',
      )
      .populate({
        path: 'doctorInfo.specialty',
        select: 'persianName englishName slug',
      })
      .lean()

    if (!doctor) {
      return errorResponse(event, 404, 'پزشک یافت نشد')
    }

    const comments = await Comment.find({
      doctorId,
      status: 'approved',
    })
      .select('rating comment createdAt userId')
      .populate({
        path: 'userId',
        select: 'firstName lastName',
      })
      .sort({ createdAt: -1 })
      .lean()

    const commentsCount = comments.length
    const averageRating = commentsCount
      ? Number(
          (
            comments.reduce((sum, item) => sum + item.rating, 0) / commentsCount
          ).toFixed(1),
        )
      : 0

    return successResponse(event, 200, 'اطلاعات پزشک', {
      ...doctor,
      averageRating,
      commentsCount,
      comments,
    })
  } catch (err: any) {
    return errorResponse(event, 500, 'خطای سرور', err?.message)
  }
})
