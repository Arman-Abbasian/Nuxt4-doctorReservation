import { User } from '~~/server/model/User'
import { successResponse, errorResponse } from '~~/server/utils/response'

export default defineEventHandler(async (event) => {
  try {
    const doctorId = event.context.user.userId

    const doctor = await User.findById(doctorId)
      .select({
        _id: 0,
        otp: 0,
        otpExpireAt: 0,
        refreshToken: 0,
        isActive: false,
        'doctorInfo.workTimes': 0,
        'doctorInfo._id': 0,
        __v: 0,
      })
      .populate({
        path: 'doctorInfo.specialty',
        select: 'persianName englishName',
      })

    if (!doctor || doctor.role !== 'doctor') {
      return errorResponse(event, 404, 'دکتر یافت نشد')
    }

    return successResponse(event, 200, 'پروفایل دکتر', doctor)
  } catch (err: any) {
    return errorResponse(
      event,
      500,
      'خطا در دریافت پروفایل',
      err?.message || 'خطای ناشناخته سرور',
    )
  }
})
