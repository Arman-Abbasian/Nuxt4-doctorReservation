import type { AddSpecialtyType, GetSpecialtyType } from './specialty'

export type WeekDay =
  | 'saturday'
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'

export interface DoctorWorkTime {
  _id: string
  day: WeekDay
  start: string
  end: string
}

export interface DoctorInfo {
  _id: string
  bio: string
  visitPrice: number
  workTimes: DoctorWorkTime[]
  specialty: string
}

export interface DoctorAdminType {
  _id: string
  mobile: string
  isActive: boolean
  firstName: string
  lastName: string
  doctorInfo: DoctorInfo
  isProfileCompleted: boolean
}

export interface DoctorType {
  _id: string
  mobile: string
  firstName: string
  lastName: string
  doctorInfo: DoctorInfo
  isProfileCompleted: boolean
}

export interface GetDoctorProfileType {
  firstName: string
  lastName: string
  createdAt: string
  updatedAt: string
  role: string
  mobile: string
  isProfileCompleted: boolean
  doctorInfo: { bio: string; visitPrice: number; specialty: GetSpecialtyType }
}
export interface EditDoctorProfileType {
  firstName?: string
  lastName?: string
  bio?: string
  visitPrice?: number
  specialty?: string
}

export interface DoctorStatisticsType {
  daysOnPlatform: number
  totalReservations: number
  reservationsByDate: { _id: string; count: number }[]
}

export interface UpdateSchedulePayload {
  day: WeekDay
  start: string
  end: string
}

export type ReservationStatus =
  | 'pending'
  | 'reserved'
  | 'canceledByDoctor'
  | 'canceledByUser'

export interface DoctorReservationType {
  _id: string
  date: string
  time: string
  status: ReservationStatus
  description?: string
  userId?: {
    _id: string
    firstName: string | null
    lastName: string | null
    mobile: string
  } | null
}

export interface DoctorCommentType {
  _id: string
  rating: number
  comment?: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  userId?: {
    _id: string
    firstName: string | null
    lastName: string | null
  } | null
  reservationId?: {
    _id: string
    date: string
    time: string
  } | null
}

export interface PublicDoctorType {
  _id: string
  firstName: string | null
  lastName: string | null
  averageRating: number
  commentsCount: number
  doctorInfo?: {
    bio?: string
    visitPrice?: number
    specialty?: {
      _id: string
      persianName: string
      englishName: string
      slug: string
    } | null
  }
}

export interface PublicDoctorCommentType {
  _id: string
  rating: number
  comment?: string
  createdAt: string
  userId?: {
    _id: string
    firstName: string | null
    lastName: string | null
  } | null
}

export interface PublicDoctorDetailType extends PublicDoctorType {
  doctorInfo?: PublicDoctorType['doctorInfo'] & {
    workTimes?: DoctorWorkTime[]
  }
  comments: PublicDoctorCommentType[]
}

export interface TimeSlot {
  time: string
  isAvailable: boolean
}

export interface AvailableTimesType {
  date: string
  day: WeekDay
  slotDuration: number
  slots: TimeSlot[]
}
