import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { Reservation } from '~~/server/model/Reservation'
import { successResponse, errorResponse } from '~~/server/utils/response'
import { objectIdSchema } from '~~/server/validator/generalValidator'

dayjs.extend(utc)
dayjs.extend(timezone)

const TEHRAN_TZ = 'Asia/Tehran'

export default defineEventHandler(async (event) => {
  const validated = await validateMiddleware(event, objectIdSchema)
  if (!validated.ok) return validated.response

  try {
    const userId = event.context.user?.userId
    const reservationId = validated.data.params.id

    const reservation = await Reservation.findOne({
      _id: reservationId,
      userId,
      status: { $in: ['pending', 'reserved'] },
    })

    if (!reservation) {
      return errorResponse(event, 404, 'نوبت پیدا نشد یا قابل لغو نیست')
    }

    const slotDateTime = dayjs.tz(
      `${reservation.date} ${reservation.time}`,
      'YYYY-MM-DD HH:mm',
      TEHRAN_TZ,
    )
    const now = dayjs().tz(TEHRAN_TZ)

    if (slotDateTime.isBefore(now)) {
      return errorResponse(event, 400, 'امکان لغو نوبت‌های گذشته وجود ندارد')
    }

    reservation.status = 'canceledByUser'
    await reservation.save()

    return successResponse(event, 200, 'نوبت با موفقیت لغو شد', reservation)
  } catch (err: any) {
    return errorResponse(event, 500, 'خطا در لغو نوبت', err?.message)
  }
})
