import mongoose from 'mongoose'
import { Comment } from '~~/server/model/Comment'
import { Specialty } from '~~/server/model/Specialty'
import { User } from '~~/server/model/User'
import { successResponse, errorResponse } from '~~/server/utils/response'
import { getDoctorsQuerySchema } from '~~/server/validator/globalValidator'

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export default defineEventHandler(async (event) => {
  const validated = await validateMiddleware(event, getDoctorsQuerySchema)
  if (!validated.ok) return validated.response

  try {
    const { specialty, search } = validated.data.query

    const filter: Record<string, any> = {
      role: 'doctor',
      isActive: true,
      isProfileCompleted: true,
    }

    if (specialty) {
      if (mongoose.Types.ObjectId.isValid(specialty)) {
        filter['doctorInfo.specialty'] = new mongoose.Types.ObjectId(specialty)
      } else {
        const foundSpecialty = await Specialty.findOne({
          slug: specialty,
          isActive: true,
        })
          .select('_id')
          .lean()

        if (!foundSpecialty) {
          return successResponse(event, 200, 'لیست پزشکان', [])
        }

        filter['doctorInfo.specialty'] = foundSpecialty._id
      }
    }

    if (search) {
      const safeSearch = escapeRegex(search)
      filter.$or = [
        { firstName: { $regex: safeSearch, $options: 'i' } },
        { lastName: { $regex: safeSearch, $options: 'i' } },
      ]
    }

    const doctors = await User.find(filter)
      .select(
        'firstName lastName doctorInfo.bio doctorInfo.visitPrice doctorInfo.specialty',
      )
      .populate({
        path: 'doctorInfo.specialty',
        select: 'persianName englishName slug',
      })
      .lean()

    const doctorIds = doctors.map((d) => d._id)
    const ratings = doctorIds.length
      ? await Comment.aggregate([
          {
            $match: {
              doctorId: { $in: doctorIds },
              status: 'approved',
            },
          },
          {
            $group: {
              _id: '$doctorId',
              averageRating: { $avg: '$rating' },
              commentsCount: { $sum: 1 },
            },
          },
        ])
      : []

    const ratingMap = new Map(
      ratings.map((r) => [
        String(r._id),
        {
          averageRating: Number(r.averageRating.toFixed(1)),
          commentsCount: r.commentsCount,
        },
      ]),
    )

    const result = doctors.map((doc) => {
      const stats = ratingMap.get(String(doc._id))
      return {
        ...doc,
        averageRating: stats?.averageRating ?? 0,
        commentsCount: stats?.commentsCount ?? 0,
      }
    })

    return successResponse(event, 200, 'لیست پزشکان', result)
  } catch (err: any) {
    return errorResponse(event, 500, 'خطای سرور', err?.message)
  }
})
