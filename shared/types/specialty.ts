export interface AddSpecialtyType {
  persianName: string
  englishName: string
  slug: string
}
export interface GetSpecialtyType {
  persianName: string
  _id: string
}

export interface SpecialtyAdminType {
  _id: string
  persianName: string
  englishName: string
  slug: string
  isActive: boolean
}
