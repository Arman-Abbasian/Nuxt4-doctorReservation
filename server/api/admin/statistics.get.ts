import { Comment } from '~~/server/model/Comment'
import { Reservation } from '~~/server/model/Reservation'
import { Specialty } from '~~/server/model/Specialty'
import { User } from '~~/server/model/User'
import { successResponse, errorResponse } from '~~/server/utils/response'

export default defineEventHandler(async (event) => {
  try {
    const [
      usersCount,
      doctorsCount,
      specialtiesCount,
      reservationsCount,
      pendingCommentsCount,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'doctor' }),
      Specialty.countDocuments(),
      Reservation.countDocuments(),
      Comment.countDocuments({ status: 'pending' }),
    ])

    return successResponse(event, 200, 'آمار کل سیستم', {
      usersCount,
      doctorsCount,
      specialtiesCount,
      reservationsCount,
      pendingCommentsCount,
    })
  } catch (err: any) {
    return errorResponse(event, 500, 'خطا در دریافت آمار', err?.message)
  }
})
