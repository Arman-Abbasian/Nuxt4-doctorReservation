import { User } from '~~/server/model/User'
import { deactivateItem } from '~~/server/utils/deactivateItem'
import { objectIdSchema } from '~~/server/validator/generalValidator'

export default defineEventHandler(async (event) => {
  const validated = await validateMiddleware(event, objectIdSchema)
  if (!validated.ok) return validated.response

  return deactivateItem(event, User, 'کاربر')
})
