import { Comment } from '~~/server/model/Comment'
import { successResponse, errorResponse } from '~~/server/utils/response'

export default defineEventHandler(async (event) => {
  try {
    const doctorId = event.context.user?.userId

    const comments = await Comment.find({ doctorId })
      .populate('userId', 'firstName lastName')
      .populate('reservationId', 'date time')
      .sort({ createdAt: -1 })
      .lean()

    return successResponse(event, 200, 'لیست نظرات پزشک', comments)
  } catch (err: any) {
    return errorResponse(event, 500, 'خطا در دریافت نظرات', err?.message)
  }
})
