import api from '@/lib/api'
import { useUserStore } from '@/store/user-store'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export interface SubscriptionPlan {
  id: string
  name: string
  description: string
  price: number
  interval: 'month' | 'year'
  features: string[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

async function fetchPlans(): Promise<SubscriptionPlan[]> {
  const { data } = await api.get('/subscription-plans')
  return data
}

async function fetchPlanById(id: string): Promise<SubscriptionPlan> {
  const { data } = await api.get(`/subscription-plans/${id}`)
  return data
}

export function useSubscriptionPlans() {
  return useQuery({ queryKey: ['subscription-plans'], queryFn: fetchPlans })
}

export function useSubscriptionPlan(id: string) {
  return useQuery({
    queryKey: ['subscription-plans', id],
    queryFn: () => fetchPlanById(id),
    enabled: !!id,
  })
}

export function useCreateSubscriptionPlan() {
  const queryClient = useQueryClient()
  const { token } = useUserStore()

  return useMutation({
    mutationFn: async (
      data: Omit<
        SubscriptionPlan,
        'id' | 'isActive' | 'createdAt' | 'updatedAt'
      >
    ) => {
      const res = await api.post('/subscription-plans', data, {
        headers: { Authorization: `Bearer ${token}` },
      })
      return res.data
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] }),
  })
}

export function useUpdateSubscriptionPlan() {
  const queryClient = useQueryClient()
  const { token } = useUserStore()

  return useMutation({
    mutationFn: async ({
      id,
      ...data
    }: Partial<SubscriptionPlan> & { id: string }) => {
      const res = await api.patch(`/subscription-plans/${id}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      })
      return res.data
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] }),
  })
}

export function useDeleteSubscriptionPlan() {
  const queryClient = useQueryClient()
  const { token } = useUserStore()

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/subscription-plans/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      return res.data
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] }),
  })
}
