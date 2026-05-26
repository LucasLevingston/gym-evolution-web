'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import api from '@/lib/api'
import { useUserStore } from '@/store/user-store'
import type { Feature, Plan } from '@/types/PlanType'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const planKeys = {
  all: ['plans'] as const,
  byProfessional: (professionalId: string) =>
    [...planKeys.all, 'professional', professionalId] as const,
  detail: (id: string) => [...planKeys.all, id] as const,
}

// ---------------------------------------------------------------------------
// DTOs (re-exported so consumers don't need to re-declare)
// ---------------------------------------------------------------------------
export interface CreatePlanDto {
  name: string
  description?: string
  price: number
  duration: number
  features: Feature[]
  professionalId: string
}

export interface UpdatePlanDto {
  name?: string
  description?: string
  price?: number
  duration?: number
  features?: Feature[]
  isActive?: boolean
}

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function usePlan(id: string) {
  return useQuery({
    queryKey: planKeys.detail(id),
    queryFn: () => api.get<Plan>(`/plans/${id}`).then(r => r.data),
    enabled: !!id,
  })
}

export function usePlansByProfessional(professionalId: string) {
  return useQuery({
    queryKey: planKeys.byProfessional(professionalId),
    queryFn: () =>
      api
        .get<Plan[]>(`/plans/professional/${professionalId}`)
        .then(r => r.data),
    enabled: !!professionalId,
  })
}

/** Convenience hook: fetches plans for the currently logged-in professional. */
export function useMyPlans() {
  const { user } = useUserStore()
  const userId = user?.id ?? ''

  return useQuery({
    queryKey: planKeys.byProfessional(userId),
    queryFn: () =>
      api.get<Plan[]>(`/plans/professional/${userId}`).then(r => r.data),
    enabled: !!userId,
  })
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------
export function useCreatePlan() {
  const queryClient = useQueryClient()
  return useMutation<Plan, Error, CreatePlanDto>({
    mutationFn: plan => api.post<Plan>('/plans', { plan }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: planKeys.all })
      toast.success('Plano criado com sucesso')
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao criar plano'
      toast.error(message)
    },
  })
}

export function useUpdatePlan() {
  const queryClient = useQueryClient()
  return useMutation<Plan, Error, { id: string; plan: UpdatePlanDto }>({
    mutationFn: ({ id, plan }) =>
      api.patch<Plan>(`/plans/${id}`, { plan }).then(r => r.data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: planKeys.all })
      queryClient.invalidateQueries({ queryKey: planKeys.detail(id) })
      toast.success('Plano atualizado com sucesso')
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao atualizar plano'
      toast.error(message)
    },
  })
}

export function useDeactivatePlan() {
  const queryClient = useQueryClient()
  return useMutation<Plan, Error, string>({
    mutationFn: id => api.delete<Plan>(`/plans/${id}`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: planKeys.all })
      toast.success('Plano desativado com sucesso')
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao desativar plano'
      toast.error(message)
    },
  })
}
