import { Specialty } from '~~/server/model/Specialty'
import { upsertSpecialtySchema } from '~~/server/validator/adminValidator'
import { objectIdSchema } from '~~/server/validator/generalValidator'

export default defineEventHandler(async (event) => {
  const validatedId = await validateMiddleware(event, objectIdSchema)
  if (!validatedId.ok) return validatedId.response
  const { id } = validatedId.data.params

  const validatedBody = await validateMiddleware(event, upsertSpecialtySchema)
  if (!validatedBody.ok) return validatedBody.response
  const { englishName, persianName, slug } = validatedBody.data.body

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
