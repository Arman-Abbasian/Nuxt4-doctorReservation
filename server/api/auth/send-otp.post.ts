import { sendOtpSchema } from '~~/server/validator/authValidator'
import { User } from '~~/server/model/User'
import { SendOtpData } from '~~/shared/types/auth'

export default defineEventHandler(async (event) => {
  const guest = await guestMiddleware(event)
  if (!guest.ok) return guest.response

  const validated = await validateMiddleware(event, sendOtpSchema)
  if (!validated.ok) return validated.response
  const { mobile } = validated.data.body

  try {
    let user = await User.findOne({ mobile })

    if (user && !user.isActive) {
      return errorResponse(event, 403, 'حساب کاربری شما غیرفعال است')
    }

    if (
      user &&
      user.otp &&
      user.otpExpireAt &&
      user.otpExpireAt.getTime() > Date.now()
    ) {
      const remainingMs = user.otpExpireAt.getTime() - Date.now()
      const remainingSec = Math.ceil(remainingMs / 1000)

      return successResponse(
        event,
        200,
        `یک کد فعال از قبل موجود است، لطفاً ${remainingSec} ثانیه صبر کنید`,
        { remainingSec },
      )
    }

    const otp = generateOTP()
    const otpExpireAt = new Date(Date.now() + 2 * 60 * 1000)

    if (!user) {
      user = await User.create({ mobile, otp, otpExpireAt })
    } else {
      user.otp = otp
      user.otpExpireAt = otpExpireAt
      await user.save()
    }

    const remainingMs = otpExpireAt.getTime() - Date.now()
    const remainingSec = Math.ceil(remainingMs / 1000)

    const responseData: SendOtpData = {
      remainingSec,
      ...(process.env.NODE_ENV !== 'production' ? { otp } : {}),
    }

    return successResponse<SendOtpData>(event, 200, 'کد ارسال شد', responseData)
  } catch (err: any) {
    return errorResponse(event, 500, 'خطای سرور', err.message)
  }
})
