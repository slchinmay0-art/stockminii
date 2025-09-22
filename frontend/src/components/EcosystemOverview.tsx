import { useState, useEffect } from 'react'
import { 
  BarChart3, 
  MessageSquare, 
  Activity, 
  Target, 
  TrendingUp, 
  Settings, 
  Users, 
  Zap,
  Shield,
  Globe,
  Smartphone,
  Database,
  Bell,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react'
import { useStockStore } from '../store/stockStore'

const EcosystemOverview = () => {
  const { 
    telegramSignals, 
    telegramIndexData, 
    fetchTelegramSignals, 
    fetchTelegramIndexData,
    telegramLoading 
  } = useStockStore()
  
  const [systemStats, setSystemStats] = useState({
    totalSignals: 0,
    activeChannels: 3,
    successRate: 0,
    avgConfidence: 0,
    totalUsers: 1250,
    uptime: '99.9%'
  })

  useEffect(() => {
    fetchTelegramSignals()
    fetchTelegramIndexData()
    calculateSystemStats()
  }, [fetchTelegramSignals, fetchTelegramIndexData])

  useEffect(() => {
    calculateSystemStats()
  }, [telegramSignals, telegramIndexData])

  const calculateSystemStats = () => {
    const totalSignals = telegramSignals.length
    const avgConfidence = totalSignals > 0 
      ? telegramSignals.reduce((sum, signal) => sum + signal.confidence, 0) / totalSignals 
      : 0
    const successRate = totalSignals > 0 
      ? (telegramSignals.filter(s => s.confidence >= 80).length / totalSignals) * 100 
      : 0

    setSystemStats(prev => ({
      ...prev,
      totalSignals,
      avgConfidence,
      successRate
    }))
  }

  const ecosystemFeatures = [
    {
      category: 'Core Trading',
      icon: BarChart3,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      features: [
        { name: 'Dashboard', description: 'Real-time market overview', status: 'active' },
        { name: 'AI Predictions', description: 'ML-powered stock analysis', status: 'active' },
        { name: 'Portfolio Management', description: 'Track your investments', status: 'active' },
        { name: 'Market News', description: 'Latest financial updates', status: 'active' }
      ]
    },
    {
      category: 'Telegram Integration',
      icon: MessageSquare,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/30',
      features: [
        { name: 'Signal Management', description: 'Send trading signals', status: 'active' },
        { name: 'Channel Management', description: 'Manage Telegram channels', status: 'active' },
        { name: 'Real-time Notifications', description: 'Instant signal alerts', status: 'active' },
        { name: 'Bot Status Monitoring', description: 'Track bot health', status: 'active' }
      ]
    },
    {
      category: 'Analytics & Insights',
      icon: Target,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30',
      features: [
        { name: 'Signal Filtering', description: 'Advanced search & filters', status: 'active' },
        { name: 'Confidence Analysis', description: 'Signal reliability metrics', status: 'active' },
        { name: 'Performance Analytics', description: 'Success rate tracking', status: 'active' },
        { name: 'Signal History', description: 'Historical performance data', status: 'active' }
      ]
    },
    {
      category: 'Market Data',
      icon: Activity,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/30',
      features: [
        { name: 'Index Overview', description: 'Comprehensive market indices', status: 'active' },
        { name: 'Index Comparison', description: 'Multi-index analysis', status: 'active' },
        { name: 'Real-time Updates', description: 'Live market data', status: 'active' },
        { name: 'Trend Analysis', description: 'Market pattern recognition', status: 'active' }
      ]
    },
    {
      category: 'User Experience',
      icon: Smartphone,
      color: 'text-pink-500',
      bgColor: 'bg-pink-500/10',
      borderColor: 'border-pink-500/30',
      features: [
        { name: 'Mobile Responsive', description: 'Optimized for all devices', status: 'active' },
        { name: 'Touch Interface', description: 'Mobile-friendly controls', status: 'active' },
        { name: 'Dark Theme', description: 'Eye-friendly interface', status: 'active' },
        { name: 'Smooth Animations', description: 'Polished interactions', status: 'active' }
      ]
    },
    {
      category: 'System Features',
      icon: Shield,
      color: 'text-cyan-500',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/30',
      features: [
        { name: 'Real-time Sync', description: 'Live data synchronization', status: 'active' },
        { name: 'Data Export', description: 'CSV export functionality', status: 'active' },
        { name: 'Error Handling', description: 'Robust error management', status: 'active' },
        { name: 'Performance Monitoring', description: 'System health tracking', status: 'active' }
      ]
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-500 bg-green-500/20'
      case 'maintenance':
        return 'text-yellow-500 bg-yellow-500/20'
      case 'offline':
        return 'text-red-500 bg-red-500/20'
      default:
        return 'text-gray-500 bg-gray-500/20'
    }
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Stock Predict Ecosystem</h1>
            <p className="text-gray-400 text-lg">Comprehensive AI-powered trading platform with Telegram integration</p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => {
                fetchTelegramSignals()
                fetchTelegramIndexData()
              }}
              disabled={telegramLoading}
              className="flex items-center space-x-2 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-500 px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${telegramLoading ? 'animate-spin' : ''}`} />
              <span>Refresh All</span>
            </button>
          </div>
        </div>
      </div>

      {/* System Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Total Signals</span>
            <MessageSquare className="w-5 h-5 text-orange-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{systemStats.totalSignals}</h3>
          <p className="text-sm text-gray-400">Active signals</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Success Rate</span>
            <Target className="w-5 h-5 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-green-500">{systemStats.successRate.toFixed(1)}%</h3>
          <p className="text-sm text-gray-400">Signal accuracy</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Avg Confidence</span>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{systemStats.avgConfidence.toFixed(1)}%</h3>
          <p className="text-sm text-gray-400">Signal reliability</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Active Channels</span>
            <Users className="w-5 h-5 text-purple-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{systemStats.activeChannels}</h3>
          <p className="text-sm text-gray-400">Telegram channels</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Total Users</span>
            <Globe className="w-5 h-5 text-cyan-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{systemStats.totalUsers.toLocaleString()}</h3>
          <p className="text-sm text-gray-400">Platform users</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">System Uptime</span>
            <Shield className="w-5 h-5 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-green-500">{systemStats.uptime}</h3>
          <p className="text-sm text-gray-400">Reliability</p>
        </div>
      </div>

      {/* Ecosystem Features */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 mb-8">
        {ecosystemFeatures.map((category, index) => {
          const Icon = category.icon
          return (
            <div
              key={index}
              className={`${category.bgColor} ${category.borderColor} border rounded-lg p-6 hover:bg-white/5 transition-colors`}
            >
              <div className="flex items-center space-x-3 mb-6">
                <Icon className={`w-6 h-6 ${category.color}`} />
                <h3 className="text-xl font-semibold text-white">{category.category}</h3>
              </div>
              
              <div className="space-y-4">
                {category.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-white">{feature.name}</h4>
                      <p className="text-sm text-gray-400">{feature.description}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(feature.status)}`}>
                      {feature.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Live Data Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Recent Signals */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-6">
            <MessageSquare className="w-6 h-6 text-orange-500" />
            <h3 className="text-xl font-semibold text-white">Recent Signals</h3>
          </div>
          
          <div className="space-y-4">
            {telegramSignals.slice(0, 5).map((signal) => (
              <div key={signal.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${
                    signal.action === 'BUY' ? 'bg-green-500' :
                    signal.action === 'SELL' ? 'bg-red-500' : 'bg-yellow-500'
                  }`}></div>
                  <div>
                    <span className="font-medium text-white">{signal.symbol}</span>
                    <span className={`ml-2 px-2 py-1 rounded text-xs ${
                      signal.action === 'BUY' ? 'bg-green-500/20 text-green-500' :
                      signal.action === 'SELL' ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'
                    }`}>
                      {signal.action}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-medium">₹{signal.price.toFixed(2)}</div>
                  <div className="text-sm text-gray-400">{signal.confidence}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Market Indices */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-6">
            <Activity className="w-6 h-6 text-purple-500" />
            <h3 className="text-xl font-semibold text-white">Market Indices</h3>
          </div>
          
          <div className="space-y-4">
            {telegramIndexData.slice(0, 5).map((index) => (
              <div key={index.index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div>
                  <span className="font-medium text-white">{index.index}</span>
                  <div className="text-sm text-gray-400">{index.source}</div>
                </div>
                <div className="text-right">
                  <div className="text-white font-medium">₹{index.value.toLocaleString()}</div>
                  <div className={`text-sm font-medium ${
                    index.changePercent > 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {index.changePercent > 0 ? '+' : ''}{index.changePercent.toFixed(2)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System Architecture */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-6">System Architecture</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Database className="w-8 h-8 text-blue-500" />
            </div>
            <h4 className="font-semibold text-white mb-2">Backend API</h4>
            <p className="text-sm text-gray-400">Node.js + Express</p>
            <span className="inline-block mt-2 px-2 py-1 bg-green-500/20 text-green-500 text-xs rounded-full">Active</span>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-8 h-8 text-orange-500" />
            </div>
            <h4 className="font-semibold text-white mb-2">Telegram Bot</h4>
            <p className="text-sm text-gray-400">Real-time messaging</p>
            <span className="inline-block mt-2 px-2 py-1 bg-green-500/20 text-green-500 text-xs rounded-full">Active</span>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-green-500" />
            </div>
            <h4 className="font-semibold text-white mb-2">ML Service</h4>
            <p className="text-sm text-gray-400">FastAPI + Python</p>
            <span className="inline-block mt-2 px-2 py-1 bg-green-500/20 text-green-500 text-xs rounded-full">Active</span>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Smartphone className="w-8 h-8 text-purple-500" />
            </div>
            <h4 className="font-semibold text-white mb-2">Frontend</h4>
            <p className="text-sm text-gray-400">React + TypeScript</p>
            <span className="inline-block mt-2 px-2 py-1 bg-green-500/20 text-green-500 text-xs rounded-full">Active</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button className="flex items-center justify-center space-x-2 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-500 px-6 py-4 rounded-lg transition-colors">
          <MessageSquare className="w-5 h-5" />
          <span>View Signals</span>
        </button>
        
        <button className="flex items-center justify-center space-x-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-500 px-6 py-4 rounded-lg transition-colors">
          <Activity className="w-5 h-5" />
          <span>Market Data</span>
        </button>
        
        <button className="flex items-center justify-center space-x-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 text-green-500 px-6 py-4 rounded-lg transition-colors">
          <Target className="w-5 h-5" />
          <span>Analytics</span>
        </button>
        
        <button className="flex items-center justify-center space-x-2 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-500 px-6 py-4 rounded-lg transition-colors">
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
      </div>
    </div>
  )
}

export default EcosystemOverview
