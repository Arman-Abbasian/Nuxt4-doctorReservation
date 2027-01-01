import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { AddSpecialtyType } from '~~/shared/types/specialty'
import type { ApiResponse } from '~~/shared/types/types'
import { ADMIN_SPECIALTY_QUERY_KEY } from '../queries/useAdminSpecialtyQuery'

export const useEditSpecialty = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      persianName,
      englishName,
      slug,
    }: AddSpecialtyType & { id: string }) => {
      return $fetch<ApiResponse<null>>(`/api/admin/specialty/${id}`, {
        method: 'PUT',
        body: { persianName, englishName, slug },
      })
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_SPECIALTY_QUERY_KEY,
      })
    },
  })
}
