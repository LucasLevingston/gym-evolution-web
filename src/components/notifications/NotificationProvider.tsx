'use client'

import {
  useAddNotification,
  useClearAllNotifications,
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotifications,
  useRemoveNotification,
} from '@/hooks/use-notifications'
import { useToast } from '@/hooks/use-toast'
import type { Notification } from '@/types/NotificationType'
import type React from 'react'
import { createContext, useContext } from 'react'

interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  addNotification: (
    notification: Omit<
      Notification,
      'id' | 'createdAt' | 'updatedAt' | 'read' | 'userId'
    >
  ) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  removeNotification: (id: string) => void
  clearAllNotifications: () => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
)

export const useNotificationsContext = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error(
      'useNotificationsContext must be used within a NotificationProvider'
    )
  }
  return context
}

export const NotificationProvider: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  const { toast } = useToast()
  const { notifications, unreadCount } = useNotifications()
  const addNotificationMutation = useAddNotification()
  const markAsReadMutation = useMarkNotificationAsRead()
  const markAllAsReadMutation = useMarkAllNotificationsAsRead()
  const removeNotificationMutation = useRemoveNotification()
  const clearAllMutation = useClearAllNotifications()

  const addNotification = (
    notification: Omit<
      Notification,
      'id' | 'createdAt' | 'updatedAt' | 'read' | 'userId'
    >
  ) => {
    toast({
      title: notification.title,
      description: notification.message,
      variant: notification.type === 'error' ? 'destructive' : 'default',
    })
    addNotificationMutation.mutate(notification)
  }

  const markAsRead = (id: string) => {
    markAsReadMutation.mutate(id)
  }

  const markAllAsRead = () => {
    markAllAsReadMutation.mutate()
  }

  const removeNotification = (id: string) => {
    removeNotificationMutation.mutate(id)
  }

  const clearAllNotifications = () => {
    clearAllMutation.mutate()
  }

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearAllNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}
