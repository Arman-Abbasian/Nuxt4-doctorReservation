import { Comment } from '~~/server/model/Comment'
import { successResponse, errorResponse } from '~~/server/utils/response'

export default defineEventHandler(async (event) => {
  const auth = authorizeMiddleware(event, 'admin')
  if (!auth.ok) return auth.response

  try {
    const comments = await Comment.find()
      .populate('userId', 'firstName lastName mobile')
      .populate('doctorId', 'firstName lastName')
      .populate('reservationId', 'date time')
      .sort({ createdAt: -1 })
      .lean()

    return successResponse(event, 200, 'لیست نظرات', comments)
  } catch (err: any) {
    return errorResponse(event, 500, 'خطای سرور', err.message)
  }
})
