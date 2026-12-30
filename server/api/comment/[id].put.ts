import { Comment } from '~~/server/model/Comment'
import { successResponse, errorResponse } from '~~/server/utils/response'
import { changeCommentStatusSchema } from '~~/server/validator/commentValidator'
import { objectIdSchema } from '~~/server/validator/generalValidator'

export default defineEventHandler(async (event) => {
  const auth = authorizeMiddleware(event, 'admin')
  if (!auth.ok) return auth.response

  const validatedId = await validateMiddleware(event, objectIdSchema)
  if (!validatedId.ok) return validatedId.response
  const { id } = validatedId.data.params

  const validatedBody = await validateMiddleware(
    event,
    changeCommentStatusSchema,
  )
  if (!validatedBody.ok) return validatedBody.response
  const { status } = validatedBody.data.body

  try {
    const updatedComment = await Comment.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        lean: true,
      },
    )

    if (!updatedComment) {
      return errorResponse(event, 404, `نظر با شناسه ${id} یافت نشد.`)
    }

    return successResponse(event, 200, 'وضعیت نظر با موفقیت بروزرسانی شد.')
  } catch (err: any) {
    console.error('Error in admin comments put handler:', err)
    return errorResponse(
      event,
      err.statusCode || 500,
      'خطا در بروزرسانی وضعیت نظر.',
      err.message,
    )
  }
})
