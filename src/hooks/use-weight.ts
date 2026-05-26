import api from '@/lib/api'
import type { WeightType } from '@/types/userType'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const weightKeys = {
  all: ['weights'] as const,
  detail: (id: string) => [...weightKeys.all, id] as const,
}

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function useWeights() {
  return useQuery({
    queryKey: weightKeys.all,
    queryFn: () => api.get<WeightType[]>('/weights').then(r => r.data),
  })
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------
export function useAddWeight() {
  const queryClient = useQueryClient()
  return useMutation<WeightType, Error, Omit<WeightType, 'id'>>({
    mutationFn: newWeight =>
      api.post<WeightType>('/weights', newWeight).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: weightKeys.all })
      toast.success('Peso registrado com sucesso')
    },
    onError: () => toast.error('Falha ao registrar peso'),
  })
}

export function useUpdateWeight() {
  const queryClient = useQueryClient()
  return useMutation<WeightType, Error, WeightType>({
    mutationFn: updatedWeight =>
      api
        .put<WeightType>(`/weights/${updatedWeight.id}`, updatedWeight)
        .then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: weightKeys.all })
      toast.success('Peso atualizado com sucesso')
    },
    onError: () => toast.error('Falha ao atualizar peso'),
  })
}

export function useDeleteWeight() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, string>({
    mutationFn: id => api.delete(`/weights/${id}`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: weightKeys.all })
      toast.success('Peso removido com sucesso')
    },
    onError: () => toast.error('Falha ao remover peso'),
  })
}

// ---------------------------------------------------------------------------
// Backwards-compatible composed hook
// ---------------------------------------------------------------------------
export function useWeight() {
  const query = useWeights()
  const addMutation = useAddWeight()
  const updateMutation = useUpdateWeight()
  const deleteMutation = useDeleteWeight()

  return {
    weights: query.data ?? [],
    isLoading: query.isPending,
    error: query.error?.message ?? null,
    fetchWeights: () => query.refetch(),
    addWeight: (newWeight: Omit<WeightType, 'id'>) =>
      addMutation.mutateAsync(newWeight),
    updateWeight: (updatedWeight: WeightType) =>
      updateMutation.mutateAsync(updatedWeight),
    deleteWeight: ({ id }: { id: string; token?: string }) =>
      deleteMutation.mutateAsync(id),
  }
}
