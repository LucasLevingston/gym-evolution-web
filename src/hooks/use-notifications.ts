'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import api from '@/lib/api'
import { useUserStore } from '@/store/user-store'
import type {
  CreateNotificationDto,
  Notification,
} from '@/types/NotificationType'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const notificationKeys = {
  all: ['notifications'] as const,
  byUser: (userId: string) =>
    [...notificationKeys.all, 'user', userId] as const,
}

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function useNotifications() {
  const { user } = useUserStore()
  const userId = user?.id ?? ''

  const query = useQuery({
    queryKey: notificationKeys.byUser(userId),
    queryFn: () =>
      api
        .get<Notification[]>(`/notifications?userId=${userId}`)
        .then(r => r.data),
    enabled: !!userId,
  })

  const notifications = query.data ?? []
  const unreadCount = notifications.filter(n => !n.read).length

  return {
    ...query,
    notifications,
    unreadCount,
  }
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------
export function useAddNotification() {
  const { user } = useUserStore()
  const queryClient = useQueryClient()
  const userId = user?.id ?? ''

  return useMutation<
    Notification | null,
    Error,
    Omit<CreateNotificationDto, 'userId'>
  >({
    mutationFn: notification => {
      if (!userId) return Promise.resolve(null)
      return api
        .post<Notification>('/notifications', { ...notification, userId })
        .then(r => r.data)
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: notificationKeys.byUser(userId),
        })
      }
    },
  })
}

export function useMarkNotificationAsRead() {
  const { user } = useUserStore()
  const queryClient = useQueryClient()
  const userId = user?.id ?? ''

  return useMutation<Notification, Error, string>({
    mutationFn: id =>
      api
        .patch<Notification>(`/notifications/${id}`, { read: true })
        .then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: notificationKeys.byUser(userId),
      })
    },
  })
}

export function useMarkAllNotificationsAsRead() {
  const { user } = useUserStore()
  const queryClient = useQueryClient()
  const userId = user?.id ?? ''

  return useMutation<unknown, Error, void>({
    mutationFn: () =>
      api.patch(`/notifications/mark-all-read/${userId}`, {}).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: notificationKeys.byUser(userId),
      })
    },
  })
}

export function useRemoveNotification() {
  const { user } = useUserStore()
  const queryClient = useQueryClient()
  const userId = user?.id ?? ''

  return useMutation<unknown, Error, string>({
    mutationFn: id => api.delete(`/notifications/${id}`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: notificationKeys.byUser(userId),
      })
    },
  })
}

export function useClearAllNotifications() {
  const { user } = useUserStore()
  const queryClient = useQueryClient()
  const userId = user?.id ?? ''

  return useMutation<unknown, Error, void>({
    mutationFn: () =>
      api.delete(`/notifications/clear-all/${userId}`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: notificationKeys.byUser(userId),
      })
    },
  })
}
