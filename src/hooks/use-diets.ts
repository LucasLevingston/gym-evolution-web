import api from '@/lib/api'
import type { DietType, MealType } from '@/types/DietType'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const dietKeys = {
  all: ['diets'] as const,
  byUser: (userId: string) => [...dietKeys.all, 'user', userId] as const,
  detail: (id: string) => [...dietKeys.all, id] as const,
}

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function useDiets(userId?: string) {
  return useQuery({
    queryKey: userId ? dietKeys.byUser(userId) : dietKeys.all,
    queryFn: () => {
      const url = userId ? `/diets?userId=${userId}` : '/diets'
      return api.get<DietType[]>(url).then(r => r.data)
    },
  })
}

export function useDiet(id: string) {
  return useQuery({
    queryKey: dietKeys.detail(id),
    queryFn: () => api.get<DietType>(`/diets/${id}`).then(r => r.data),
    enabled: !!id,
  })
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------
export function useCreateDiet() {
  const queryClient = useQueryClient()
  return useMutation<DietType, Error, Omit<DietType, 'id'>>({
    mutationFn: diet => api.post<DietType>('/diets', diet).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dietKeys.all })
      toast.success('Dieta criada com sucesso')
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao criar dieta'
      toast.error(message)
    },
  })
}

export function useUpdateDiet() {
  const queryClient = useQueryClient()
  return useMutation<DietType, Error, Partial<DietType>>({
    mutationFn: diet =>
      api.put<DietType>(`/diets/${diet.id}`, diet).then(r => r.data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: dietKeys.all })
      if (variables.id) {
        queryClient.invalidateQueries({
          queryKey: dietKeys.detail(variables.id),
        })
      }
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao atualizar dieta'
      toast.error(message)
    },
  })
}

export function useDeleteDiet() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, string>({
    mutationFn: dietId => api.delete(`/diets/${dietId}`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dietKeys.all })
      toast.success('Dieta removida com sucesso')
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao remover dieta'
      toast.error(message)
    },
  })
}

export function useMarkMealComplete() {
  const queryClient = useQueryClient()
  return useMutation<MealType, Error, string>({
    mutationFn: id =>
      api.patch<MealType>(`/diets/${id}/complete`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dietKeys.all })
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao marcar refeição como completa'
      toast.error(message)
    },
  })
}
