import api from '@/lib/api'
import type { Purchase } from '@/types/PurchaseType'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const purchaseKeys = {
  all: ['purchases'] as const,
  byUser: (userId: string) => [...purchaseKeys.all, 'user', userId] as const,
  byProfessional: (id: string) =>
    [...purchaseKeys.all, 'professional', id] as const,
  detail: (id: string) => [...purchaseKeys.all, id] as const,
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface PaymentResult {
  purchaseId: string
  paymentId: string
  paymentUrl: string
  status: string
}

interface CreatePurchaseParams {
  planId: string
  successUrl: string
  cancelUrl: string
  paymentMethod: string
  amount: number
  professonalId: string
  buyerId: string
}

interface RetryPaymentParams {
  purchaseId: string
  paymentMethod: string
  successUrl: string
  cancelUrl: string
}

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function useUserPurchases(userId: string) {
  return useQuery({
    queryKey: purchaseKeys.byUser(userId),
    queryFn: () =>
      api.get<Purchase[]>(`/purchases/user/${userId}`).then(r => r.data),
    enabled: !!userId,
  })
}

export function useProfessionalPurchases(userId: string) {
  return useQuery({
    queryKey: purchaseKeys.byProfessional(userId),
    queryFn: () =>
      api
        .get<Purchase[]>(`/purchases/professional/${userId}`)
        .then(r => r.data),
    enabled: !!userId,
  })
}

export function usePurchase(id: string) {
  return useQuery({
    queryKey: purchaseKeys.detail(id),
    queryFn: () => api.get<Purchase>(`/purchases/${id}`).then(r => r.data),
    enabled: !!id,
  })
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------
export function useCreatePurchase() {
  const queryClient = useQueryClient()
  return useMutation<PaymentResult, Error, CreatePurchaseParams>({
    mutationFn: params =>
      api.post<PaymentResult>('/purchases', params).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: purchaseKeys.all })
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || 'Falha ao criar compra'
      toast.error(message)
    },
  })
}

export function useCancelPurchase() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, { id: string; reason: string }>({
    mutationFn: ({ id, reason }) =>
      api.put(`/purchases/${id}/cancel`, { reason }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: purchaseKeys.all })
      toast.success('Compra cancelada com sucesso')
    },
    onError: () => toast.error('Falha ao cancelar compra'),
  })
}

export function useRetryPayment() {
  const queryClient = useQueryClient()
  return useMutation<PaymentResult, Error, RetryPaymentParams>({
    mutationFn: ({ purchaseId, paymentMethod, successUrl, cancelUrl }) =>
      api
        .post<PaymentResult>(`/purchases/${purchaseId}/retry-payment`, {
          paymentMethod,
          successUrl,
          cancelUrl,
        })
        .then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: purchaseKeys.all })
    },
    onError: () => toast.error('Falha ao processar pagamento'),
  })
}

export function useRefundPurchase() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, string>({
    mutationFn: purchaseId =>
      api.put(`/purchases/${purchaseId}/refund`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: purchaseKeys.all })
      toast.success('Reembolso solicitado com sucesso')
    },
    onError: () => toast.error('Falha ao solicitar reembolso'),
  })
}
