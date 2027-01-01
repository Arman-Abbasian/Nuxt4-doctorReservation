import type { ReservationStatus } from './doctor'

export interface UserAdminType {
  _id: string
  mobile: string
  isActive: boolean
  firstName: string
  lastName: string
  isProfileCompleted: boolean
}

export interface UserProfileType {
  _id: string
  mobile: string
  firstName: string | null
  lastName: string | null
  role: string
  isProfileCompleted: boolean
  createdAt?: string
  updatedAt?: string
}

export interface UserReservationType {
  _id: string
  date: string
  time: string
  status: ReservationStatus
  description?: string
  hasComment: boolean
  doctorId?: {
    _id: string
    firstName: string | null
    lastName: string | null
    doctorInfo?: {
      visitPrice?: number
      specialty?: {
        _id: string
        persianName: string
        englishName: string
        slug: string
      } | null
    }
  } | null
}

export interface AddCommentPayload {
  doctorId: string
  reservationId: string
  rating: number
  comment?: string
}
