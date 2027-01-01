import { useQuery } from '@tanstack/vue-query'
import type { PublicSpecialtyType } from '~~/shared/types/specialty'
import type { ApiResponse } from '~~/shared/types/types'

export const GLOBAL_SPECIALTIES_QUERY_KEY = ['global-specialties-list']

export const useGlobalSpecialtiesQuery = (
  initialData?: ApiResponse<PublicSpecialtyType[]> | null,
) => {
  return useQuery({
    queryKey: GLOBAL_SPECIALTIES_QUERY_KEY,
    queryFn: () =>
      $fetch<ApiResponse<PublicSpecialtyType[]>>('/api/global/specialties'),
    initialData: initialData ?? undefined,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  })
}
