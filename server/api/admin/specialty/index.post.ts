import { Specialty } from '~~/server/model/Specialty'
import { upsertSpecialtySchema } from '~~/server/validator/adminValidator'

export default defineEventHandler(async (event) => {
  const validated = await validateMiddleware(event, upsertSpecialtySchema)
  if (!validated.ok) return validated.response
  const { slug, persianName, englishName } = validated.data.body

  try {

    const query = {
      $or: [{ slug }, { persianName }, { englishName }],
    }

    const existingSpecialty = await Specialty.findOne(query as any).lean()

    if (existingSpecialty) {
      return errorResponse(event, 400, 'این تخصص یا اسلاگ قبلاً ثبت شده است')
    }

    // 3. ایجاد تخصص
    const specialty = await Specialty.create({
      persianName,
      englishName,
      slug,
    })

    return successResponse(event, 201, 'تخصص با موفقیت ایجاد شد')
  } catch (error: any) {
    if (error?.code === 11000) {
      return errorResponse(event, 400, 'اطلاعات وارد شده تکراری است')
    }

    return errorResponse(
      event,
      error?.statusCode || 500,
      error?.statusMessage || 'خطای سرور در ایجاد تخصص',
      process.env.NODE_ENV === 'development' ? error?.message : null,
    )
  }
})
