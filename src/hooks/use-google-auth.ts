'use client'

import api from '@/lib/api'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface ConnectionInfo {
  email: string
  name?: string
  picture?: string
  expiresAt?: number
}

interface GoogleStatus {
  connected: boolean
  email?: string
  name?: string
  picture?: string
  expiresAt?: number
}

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const googleAuthKeys = {
  all: ['google-auth'] as const,
  status: () => [...googleAuthKeys.all, 'status'] as const,
}

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function useGoogleStatus() {
  return useQuery({
    queryKey: googleAuthKeys.status(),
    queryFn: () => api.get<GoogleStatus>('/google/status').then(r => r.data),
    retry: 1,
  })
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------
export function useGoogleConnect() {
  return useMutation<void, Error, void>({
    mutationFn: async () => {
      const { data } = await api.get<{ authUrl?: string; error?: string }>(
        '/auth/google'
      )
      if (!data.authUrl) {
        throw new Error(data.error || 'Failed to start Google authentication')
      }
      window.location.href = data.authUrl
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : 'Failed to connect to Google'
      toast.error(message)
    },
  })
}

export function useGoogleDisconnect() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, void>({
    mutationFn: () => api.post('/google/disconnect').then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: googleAuthKeys.status() })
      toast.success('Desconectado do Google com sucesso')
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : 'Failed to disconnect from Google'
      toast.error(message)
    },
  })
}

export function useGoogleRefreshToken() {
  const queryClient = useQueryClient()
  return useMutation<ConnectionInfo, Error, string>({
    mutationFn: (code: string) =>
      api.post<ConnectionInfo>('/google/token', { code }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: googleAuthKeys.status() })
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : 'Failed to connect to Google'
      toast.error(message)
    },
  })
}

// ---------------------------------------------------------------------------
// Composed hook (keeps the existing component API surface)
// ---------------------------------------------------------------------------
export function useGoogleAuth() {
  const statusQuery = useGoogleStatus()
  const connectMutation = useGoogleConnect()
  const disconnectMutation = useGoogleDisconnect()
  const refreshTokenMutation = useGoogleRefreshToken()

  const status = statusQuery.data

  const isConnected = status?.connected ?? false
  const isConnecting = connectMutation.isPending
  const connectionInfo: ConnectionInfo | null =
    isConnected && status
      ? {
          email: status.email ?? '',
          name: status.name,
          picture: status.picture,
          expiresAt: status.expiresAt,
        }
      : null

  return {
    isConnected,
    isConnecting,
    connectionInfo,
    error: statusQuery.error?.message ?? connectMutation.error?.message ?? null,
    connect: () => connectMutation.mutateAsync(),
    disconnect: () => disconnectMutation.mutateAsync(),
    refreshToken: (code: string) => refreshTokenMutation.mutateAsync(code),
    checkConnectionStatus: () => statusQuery.refetch(),
  }
}
