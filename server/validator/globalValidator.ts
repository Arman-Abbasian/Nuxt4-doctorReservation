import { z } from 'zod'
import { Types } from 'mongoose'
import { dateRegex } from '../../shared/constant/regex'

export const getDoctorsQuerySchema = z.object({
  query: z.object({
    specialty: z.string().trim().optional(),
    search: z.string().trim().max(50, 'عبارت جستجو طولانی است').optional(),
  }),
})

export const getAvailableTimesSchema = z.object({
  params: z.object({
    id: z
      .string()
      .trim()
      .refine((val) => Types.ObjectId.isValid(val), {
        message: 'شناسه پزشک معتبر نیست',
      }),
  }),
  query: z.object({
    date: z.string().regex(dateRegex, 'فرمت تاریخ باید YYYY-MM-DD باشد'),
  }),
})
