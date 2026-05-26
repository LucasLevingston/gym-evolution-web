'use client'

import api from '@/lib/api'
import type { HistoryType } from '@/types/userType'
import { useQuery } from '@tanstack/react-query'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const historyKeys = {
  all: ['history'] as const,
}

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function useHistory() {
  return useQuery({
    queryKey: historyKeys.all,
    queryFn: () => api.get<HistoryType[]>('/history/').then(r => r.data),
  })
}
