import type { Role } from '../constant/enum'

export type SendOtpData = {
  otp?: string
  remainingSec: number
}

export interface AuthUser {
  _id: string
  firstName: string | null
  lastName: string | null
  mobile: string
  role: Role
  isActive: boolean
  isProfileCompleted: boolean
}
