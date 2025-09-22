import { Link, useLocation } from 'react-router-dom'
import { BarChart3, Briefcase, Brain, Newspaper, TrendingUp, MessageSquare, Activity, Send, Wifi, WifiOff, Menu, X, Target, Settings, Globe } from 'lucide-react'
import { useStockStore } from '../store/stockStore'
import { useState, useEffect } from 'react'
import axios from 'axios'

const Sidebar = () => {
  const location = useLocation()
  const { marketData } = useStockStore()
  const [telegramBotStatus, setTelegramBotStatus] = useState<'online' | 'offline' | 'checking'>('checking')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    checkTelegramBotStatus()
    // Check status every 30 seconds
    const interval = setInterval(checkTelegramBotStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const checkTelegramBotStatus = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/telegram/signals`)
      setTelegramBotStatus('online')
    } catch (error) {
      setTelegramBotStatus('offline')
    }
  }

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: BarChart3 },
    { path: '/portfolio', label: 'Portfolio', icon: Briefcase },
    { path: '/predictions', label: 'AI Predictions', icon: Brain },
    { path: '/news', label: 'Market News', icon: Newspaper },
    { path: '/telegram-signals', label: 'Telegram Signals', icon: MessageSquare },
    { path: '/telegram-index', label: 'Market Indices', icon: Activity },
    { path: '/signal-management', label: 'Signal Management', icon: Send },
    { path: '/index-overview', label: 'Index Overview', icon: BarChart3 },
    { path: '/signal-filtering', label: 'Signal Filtering', icon: Activity },
    { path: '/signal-confidence', label: 'Confidence Analysis', icon: Target },
    { path: '/signal-history', label: 'Signal History', icon: Activity },
    { path: '/index-comparison', label: 'Index Comparison', icon: BarChart3 },
    { path: '/channel-management', label: 'Channel Management', icon: Settings },
    { path: '/performance-analytics', label: 'Performance Analytics', icon: TrendingUp },
    { path: '/ecosystem', label: 'Ecosystem Overview', icon: Globe }
  ]

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors"
      >
        {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar */}
      <div className={`fixed left-0 top-0 h-full w-64 bg-white/5 backdrop-blur-sm border-r border-white/10 transition-transform duration-300 z-40 lg:translate-x-0 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-6">
          {/* Logo */}
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-orange-500">Stock Predict</h1>
              <p className="text-sm text-gray-400">AI-Powered Analysis</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors touch-target ${
                    isActive
                      ? 'bg-orange-500/20 text-orange-500 border border-orange-500/30'
                      : 'text-gray-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Market Status */}
          <div className="mt-8 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
            <div className="flex items-center space-x-2 mb-3">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <h3 className="text-sm font-semibold text-green-500">Market Status</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">NIFTY 50</span>
                <span className="text-sm font-semibold text-green-500">
                  +{marketData.nifty50.changePercent}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">SENSEX</span>
                <span className="text-sm font-semibold text-green-500">
                  +{marketData.sensex.changePercent}%
                </span>
              </div>
            </div>
          </div>

          {/* Telegram Bot Status */}
          <div className={`mt-4 p-4 rounded-lg border ${
            telegramBotStatus === 'online' ? 'bg-green-500/10 border-green-500/20' :
            telegramBotStatus === 'offline' ? 'bg-red-500/10 border-red-500/20' :
            'bg-yellow-500/10 border-yellow-500/20'
          }`}>
            <div className="flex items-center space-x-2 mb-3">
              {telegramBotStatus === 'online' ? (
                <Wifi className="w-4 h-4 text-green-500" />
              ) : telegramBotStatus === 'offline' ? (
                <WifiOff className="w-4 h-4 text-red-500" />
              ) : (
                <div className="w-4 h-4 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
              )}
              <h3 className={`text-sm font-semibold ${
                telegramBotStatus === 'online' ? 'text-green-500' :
                telegramBotStatus === 'offline' ? 'text-red-500' :
                'text-yellow-500'
              }`}>
                Telegram Bot
              </h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Status</span>
                <span className={`text-sm font-semibold ${
                  telegramBotStatus === 'online' ? 'text-green-500' :
                  telegramBotStatus === 'offline' ? 'text-red-500' :
                  'text-yellow-500'
                }`}>
                  {telegramBotStatus === 'online' ? 'Online' :
                   telegramBotStatus === 'offline' ? 'Offline' : 'Checking...'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Signals</span>
                <span className="text-sm font-semibold text-gray-400">
                  {telegramBotStatus === 'online' ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  )
}

export default Sidebar
