export interface AdminStatisticsType {
  usersCount: number
  doctorsCount: number
  specialtiesCount: number
  reservationsCount: number
  pendingCommentsCount: number
}

export type CommentStatus = 'pending' | 'approved' | 'rejected'

export interface AdminCommentType {
  _id: string
  rating: number
  comment?: string
  status: CommentStatus
  createdAt: string
  userId?: {
    _id: string
    firstName: string | null
    lastName: string | null
    mobile: string
  } | null
  doctorId?: {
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
