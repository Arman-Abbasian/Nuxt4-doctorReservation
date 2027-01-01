import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { Reservation } from '~~/server/model/Reservation'
import { User } from '~~/server/model/User'
import { successResponse, errorResponse } from '~~/server/utils/response'
import { minutesToTime, timeToMinutes } from '~~/server/utils/timesUtiles'
import { getAvailableTimesSchema } from '~~/server/validator/globalValidator'
import { weekDayEnum } from '~~/shared/constant/enum'

dayjs.extend(customParseFormat)
dayjs.extend(utc)
dayjs.extend(timezone)

const SLOT_DURATION_MINUTES = 30
const TEHRAN_TZ = 'Asia/Tehran'

export default defineEventHandler(async (event) => {
  const validated = await validateMiddleware(event, getAvailableTimesSchema)
  if (!validated.ok) return validated.response

  try {
    const doctorId = validated.data.params.id
    const { date } = validated.data.query

    const parsedDate = dayjs.tz(date, 'YYYY-MM-DD', TEHRAN_TZ)
    if (!parsedDate.isValid() || parsedDate.format('YYYY-MM-DD') !== date) {
      return errorResponse(event, 400, 'تاریخ نامعتبر است')
    }

    const now = dayjs().tz(TEHRAN_TZ)
    if (parsedDate.isBefore(now.startOf('day'))) {
      return errorResponse(event, 400, 'تاریخ انتخاب‌شده در گذشته است')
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
      return successResponse(event, 200, 'زمان‌های موجود پزشک', {
        date,
        day: dayName,
        slotDuration: SLOT_DURATION_MINUTES,
        slots: [],
      })
    }

    const startMins = timeToMinutes(workTime.start)
    const endMins = timeToMinutes(workTime.end)

    if (startMins === false || endMins === false || endMins <= startMins) {
      return successResponse(event, 200, 'زمان‌های موجود پزشک', {
        date,
        day: dayName,
        slotDuration: SLOT_DURATION_MINUTES,
        slots: [],
      })
    }

    const bookedReservations = await Reservation.find({
      doctorId,
      date,
      status: { $in: ['pending', 'reserved'] },
    })
      .select('time')
      .lean()

    const bookedTimes = new Set(bookedReservations.map((r) => r.time))
    const isToday = parsedDate.isSame(now, 'day')
    const currentMinutes = now.hour() * 60 + now.minute()

    const slots: { time: string; isAvailable: boolean }[] = []

    for (
      let mins = startMins;
      mins + SLOT_DURATION_MINUTES <= endMins;
      mins += SLOT_DURATION_MINUTES
    ) {
      const time = minutesToTime(mins)
      const isPastSlot = isToday && mins <= currentMinutes
      slots.push({
        time,
        isAvailable: !isPastSlot && !bookedTimes.has(time),
      })
    }

    return successResponse(event, 200, 'زمان‌های موجود پزشک', {
      date,
      day: dayName,
      slotDuration: SLOT_DURATION_MINUTES,
      slots,
    })
  } catch (err: any) {
    return errorResponse(event, 500, 'خطای سرور', err?.message)
  }
})
