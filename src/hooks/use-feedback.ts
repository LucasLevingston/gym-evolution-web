'use client'

import api from '@/lib/api'
import { useQuery } from '@tanstack/react-query'

export const feedbackKeys = {
  all: ['feedbacks'] as const,
  received: () => [...feedbackKeys.all, 'received'] as const,
  given: () => [...feedbackKeys.all, 'given'] as const,
  detail: (id: string) => [...feedbackKeys.all, id] as const,
}

export function useFeedbacksReceived() {
  return useQuery({
    queryKey: feedbackKeys.received(),
    queryFn: () =>
      api.get('/features/feedbacks/received').then(r => r.data as any[]),
  })
}

export function useFeedbacksGiven() {
  return useQuery({
    queryKey: feedbackKeys.given(),
    queryFn: () =>
      api.get('/features/feedbacks/given').then(r => r.data as any[]),
  })
}

export function useFeature(id: string) {
  return useQuery({
    queryKey: feedbackKeys.detail(id),
    queryFn: () => api.get(`/features/${id}`).then(r => r.data),
    enabled: !!id,
  })
}
