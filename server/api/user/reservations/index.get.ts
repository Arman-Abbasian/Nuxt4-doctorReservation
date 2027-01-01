import { Comment } from '~~/server/model/Comment'
import { Reservation } from '~~/server/model/Reservation'
import { successResponse, errorResponse } from '~~/server/utils/response'

export default defineEventHandler(async (event) => {
  try {
    const userId = event.context.user?.userId

    const reservations = await Reservation.find({ userId })
      .populate({
        path: 'doctorId',
        select: 'firstName lastName doctorInfo.visitPrice doctorInfo.specialty',
        populate: {
          path: 'doctorInfo.specialty',
          select: 'persianName englishName slug',
        },
      })
      .sort({ date: -1, time: -1 })
      .lean()

    const reservationIds = reservations.map((r) => r._id)
    const existingComments = reservationIds.length
      ? await Comment.find({
          reservationId: { $in: reservationIds },
        })
          .select('reservationId')
          .lean()
      : []

    const commentedSet = new Set(
      existingComments.map((c) => String(c.reservationId)),
    )

    const result = reservations.map((r) => ({
      ...r,
      hasComment: commentedSet.has(String(r._id)),
    }))

    return successResponse(event, 200, 'لیست نوبت‌های من', result)
  } catch (err: any) {
    return errorResponse(event, 500, 'خطا در دریافت نوبت‌ها', err?.message)
  }
})
