import { Specialty } from '~~/server/model/Specialty'
import { upsertSpecialtySchema } from '~~/server/validator/adminValidator'
import { objectIdSchema } from '~~/server/validator/generalValidator'

export default defineEventHandler(async (event) => {
  const {
    params: { id },
  } = await validateMiddleware(event, objectIdSchema)

  const {
    body: { englishName, persianName, slug },
  } = await validateMiddleware(event, upsertSpecialtySchema)

  try {
    const updated = await Specialty.findByIdAndUpdate(
      id,
      {
        englishName,
        persianName,
        slug,
      },
      {
        new: true,
        lean: true,
      },
    )

    if (!updated) {
      return errorResponse(event, 404, 'تخصص پیدا نشد')
    }

    return successResponse(event, 200, 'تخصص بروزرسانی شد')
  } catch (error: any) {
    if (error?.code === 11000) {
      return errorResponse(event, 400, 'اطلاعات وارد شده تکراری است')
    }

    return errorResponse(
      event,
      error?.statusCode || 500,
      error?.statusMessage || 'خطای سرور',
      process.env.NODE_ENV === 'development' ? error?.message : null,
    )
  }
})
