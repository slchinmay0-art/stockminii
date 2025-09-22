import { useState, useCallback } from 'react'

export interface Notification {
  id: string
  type: 'signal' | 'index' | 'general'
  title: string
  message: string
  timestamp: number
  action?: 'BUY' | 'SELL' | 'HOLD'
  symbol?: string
  confidence?: number
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([])

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: Date.now()
    }
    
    setNotifications(prev => [newNotification, ...prev.slice(0, 4)]) // Keep only last 5 notifications
    
    // Play notification sound if available
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico'
      })
    }
  }, [])

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const clearAllNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }, [])

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications,
    requestNotificationPermission
  }
}
