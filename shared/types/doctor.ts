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
