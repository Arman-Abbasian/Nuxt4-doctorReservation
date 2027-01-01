import { User } from '~~/server/model/User'
import { successResponse, errorResponse } from '~~/server/utils/response'

export default defineEventHandler(async (event) => {
  try {
    const doctorId = event.context.user?.userId

    const doctor = await User.findById(doctorId)
      .select('doctorInfo.workTimes')
      .lean()

    if (!doctor) {
      return errorResponse(event, 404, 'پزشک یافت نشد')
    }

    return successResponse(
      event,
      200,
      'برنامه کاری پزشک',
      doctor.doctorInfo?.workTimes ?? [],
    )
  } catch (err: any) {
    return errorResponse(event, 500, 'خطا در دریافت برنامه کاری', err?.message)
  }
})
