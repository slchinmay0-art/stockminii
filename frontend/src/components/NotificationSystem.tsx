import { useState, useEffect } from 'react'
import { X, Bell, TrendingUp, TrendingDown, Activity } from 'lucide-react'

interface Notification {
  id: string
  type: 'signal' | 'index' | 'general'
  title: string
  message: string
  timestamp: number
  action?: 'BUY' | 'SELL' | 'HOLD'
  symbol?: string
  confidence?: number
}

interface NotificationSystemProps {
  notifications: Notification[]
  onRemoveNotification: (id: string) => void
}

const NotificationSystem = ({ notifications, onRemoveNotification }: NotificationSystemProps) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (notifications.length > 0) {
      setIsVisible(true)
      // Auto-hide after 5 seconds
      const timer = setTimeout(() => {
        setIsVisible(false)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [notifications])

  const getNotificationIcon = (notification: Notification) => {
    if (notification.type === 'signal') {
      switch (notification.action) {
        case 'BUY':
          return <TrendingUp className="w-5 h-5 text-green-500" />
        case 'SELL':
          return <TrendingDown className="w-5 h-5 text-red-500" />
        default:
          return <Activity className="w-5 h-5 text-yellow-500" />
      }
    }
    return <Bell className="w-5 h-5 text-orange-500" />
  }

  const getNotificationColor = (notification: Notification) => {
    if (notification.type === 'signal') {
      switch (notification.action) {
        case 'BUY':
          return 'border-green-500/30 bg-green-500/10'
        case 'SELL':
          return 'border-red-500/30 bg-red-500/10'
        default:
          return 'border-yellow-500/30 bg-yellow-500/10'
      }
    }
    return 'border-orange-500/30 bg-orange-500/10'
  }

  if (!isVisible || notifications.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 mobile-notification">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-4 min-w-80 max-w-96 mobile-full-width ${getNotificationColor(notification)} animate-slide-in`}
        >
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 mt-0.5">
              {getNotificationIcon(notification)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-white truncate">
                  {notification.title}
                </h4>
                <button
                  onClick={() => onRemoveNotification(notification.id)}
                  className="flex-shrink-0 ml-2 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-gray-300 mt-1">
                {notification.message}
              </p>
              {notification.confidence && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Confidence</span>
                    <span>{notification.confidence}%</span>
                  </div>
                  <div className="w-full bg-black/20 rounded-full h-1">
                    <div
                      className={`h-1 rounded-full ${
                        notification.confidence >= 80 ? 'bg-green-500' :
                        notification.confidence >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${notification.confidence}%` }}
                    ></div>
                  </div>
                </div>
              )}
              <div className="text-xs text-gray-500 mt-2">
                {new Date(notification.timestamp).toLocaleTimeString('en-IN', {
                  timeZone: 'Asia/Kolkata',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default NotificationSystem
