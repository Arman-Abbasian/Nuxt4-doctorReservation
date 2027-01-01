import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { Reservation } from '~~/server/model/Reservation'
import { User } from '~~/server/model/User'
import { successResponse, errorResponse } from '~~/server/utils/response'
import { timeToMinutes } from '~~/server/utils/timesUtiles'
import { reservationSchema } from '~~/server/validator/userValidator'
import { weekDayEnum } from '~~/shared/constant/enum'

dayjs.extend(customParseFormat)
dayjs.extend(utc)
dayjs.extend(timezone)

const SLOT_DURATION_MINUTES = 30
const TEHRAN_TZ = 'Asia/Tehran'

export default defineEventHandler(async (event) => {
  const validated = await validateMiddleware(event, reservationSchema)
  if (!validated.ok) return validated.response

  try {
    const userId = event.context.user?.userId
    const { doctorId, date, time, description } = validated.data.body

    const user = await User.findById(userId)
      .select('isProfileCompleted')
      .lean()

    if (!user?.isProfileCompleted) {
      return errorResponse(
        event,
        400,
        'ابتدا نام و نام خانوادگی خود را در پروفایل تکمیل کنید',
      )
    }

    const parsedDate = dayjs.tz(date, 'YYYY-MM-DD', TEHRAN_TZ)
    if (!parsedDate.isValid() || parsedDate.format('YYYY-MM-DD') !== date) {
      return errorResponse(event, 400, 'تاریخ نامعتبر است')
    }

    const slotDateTime = dayjs.tz(
      `${date} ${time}`,
      'YYYY-MM-DD HH:mm',
      TEHRAN_TZ,
    )
    const now = dayjs().tz(TEHRAN_TZ)

    if (!slotDateTime.isValid() || slotDateTime.isBefore(now)) {
      return errorResponse(event, 400, 'زمان انتخاب‌شده در گذشته است')
    }

    const doctor = await User.findOne({
      _id: doctorId,
      role: 'doctor',
      isActive: true,
      isProfileCompleted: true,
    })
      .select('doctorInfo.workTimes')
      .lean()

    if (!doctor) {
      return errorResponse(event, 404, 'پزشک یافت نشد')
    }

    const dayName = weekDayEnum[parsedDate.day()]
    const workTime = doctor.doctorInfo?.workTimes?.find(
      (item) => item.day === dayName,
    )

    if (!workTime?.start || !workTime?.end) {
      return errorResponse(event, 400, 'پزشک در این روز فعالیت ندارد')
    }

    const startMins = timeToMinutes(workTime.start)
    const endMins = timeToMinutes(workTime.end)
    const requestedMins = timeToMinutes(time)

    if (
      startMins === false ||
      endMins === false ||
      requestedMins === false ||
      requestedMins < startMins ||
      requestedMins + SLOT_DURATION_MINUTES > endMins ||
      (requestedMins - startMins) % SLOT_DURATION_MINUTES !== 0
    ) {
      return errorResponse(event, 400, 'ساعت انتخاب‌شده در برنامه کاری پزشک نیست')
    }

    const exists = await Reservation.exists({
      doctorId,
      date,
      time,
      status: { $in: ['pending', 'reserved'] },
    })

    if (exists) {
      return errorResponse(event, 409, 'این زمان قبلاً رزرو شده است')
    }

    const reservation = await Reservation.create({
      doctorId,
      userId,
      date,
      time,
      description,
      status: 'reserved',
    })

    return successResponse(event, 201, 'نوبت با موفقیت رزرو شد', reservation)
  } catch (err: any) {
    if (err?.code === 11000) {
      return errorResponse(event, 409, 'این زمان قبلاً رزرو شده است')
    }

    return errorResponse(event, 500, 'خطا در ثبت نوبت', err?.message)
  }
})
