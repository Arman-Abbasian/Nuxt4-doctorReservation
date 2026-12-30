import { Specialty } from '~~/server/model/Specialty'
import { deactivateItem } from '~~/server/utils/deactivateItem'
import { objectIdSchema } from '~~/server/validator/generalValidator'

export default defineEventHandler(async (event) => {
  const validated = await validateMiddleware(event, objectIdSchema)
  if (!validated.ok) return validated.response

  return deactivateItem(event, Specialty, 'تخصص')
})
