import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, BarChart3, Activity, RefreshCw } from 'lucide-react'
import axios from 'axios'
import StockSearch from './StockSearch'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002'

interface TelegramIndexData {
  index: string
  value: number
  change: number
  changePercent: number
  timestamp: number
  source: string
}

const TelegramIndex = () => {
  const [indexData, setIndexData] = useState<TelegramIndexData[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => {
    fetchIndexData()
    // Set up polling for real-time updates
    const interval = setInterval(fetchIndexData, 15000) // Every 15 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchIndexData = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/telegram/index`)
      setIndexData(response.data.data || [])
      setLastUpdated(new Date())
    } catch (error) {
      console.error('Error fetching Telegram index data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getChangeIcon = (changePercent: number) => {
    if (changePercent > 0) {
      return <TrendingUp className="w-5 h-5 text-green-500" />
    } else if (changePercent < 0) {
      return <TrendingDown className="w-5 h-5 text-red-500" />
    }
    return <Activity className="w-5 h-5 text-gray-500" />
  }

  const getChangeColor = (changePercent: number) => {
    if (changePercent > 0) return 'text-green-500'
    if (changePercent < 0) return 'text-red-500'
    return 'text-gray-500'
  }

  const getChangeBgColor = (changePercent: number) => {
    if (changePercent > 0) return 'bg-green-500/20 border-green-500/30'
    if (changePercent < 0) return 'bg-red-500/20 border-red-500/30'
    return 'bg-gray-500/20 border-gray-500/30'
  }

  const formatValue = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }

  const formatChange = (change: number) => {
    const sign = change >= 0 ? '+' : ''
    return `${sign}${change.toFixed(2)}`
  }

  const formatChangePercent = (changePercent: number) => {
    const sign = changePercent >= 0 ? '+' : ''
    return `${sign}${changePercent.toFixed(2)}%`
  }

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  if (loading && indexData.length === 0) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Market Indices</h1>
            <p className="text-gray-400">Real-time index data from Telegram channels</p>
          </div>
          <div className="flex items-center space-x-4">
            {lastUpdated && (
              <div className="text-sm text-gray-400">
                Last updated: {lastUpdated.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })}
              </div>
            )}
            <button
              onClick={fetchIndexData}
              disabled={loading}
              className="flex items-center space-x-2 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-500 px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Global Stock Search */}
      <div className="mb-6">
        <StockSearch />
      </div>

      {/* Market Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {indexData.map((index) => (
          <div
            key={index.index}
            className={`bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-colors ${getChangeBgColor(index.changePercent)}`}
          >
            {/* Index Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <BarChart3 className="w-6 h-6 text-orange-500" />
                <div>
                  <h3 className="text-xl font-bold text-white">{index.index}</h3>
                  <p className="text-sm text-gray-400">{index.source}</p>
                </div>
              </div>
              {getChangeIcon(index.changePercent)}
            </div>

            {/* Index Value */}
            <div className="mb-4">
              <div className="text-3xl font-bold text-white mb-1">
                ₹{formatValue(index.value)}
              </div>
              <div className="flex items-center space-x-2">
                <span className={`text-lg font-semibold ${getChangeColor(index.changePercent)}`}>
                  {formatChange(index.change)}
                </span>
                <span className={`text-lg font-semibold ${getChangeColor(index.changePercent)}`}>
                  ({formatChangePercent(index.changePercent)})
                </span>
              </div>
            </div>

            {/* Additional Info */}
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex justify-between">
                <span>Updated:</span>
                <span>{formatTimestamp(index.timestamp)}</span>
              </div>
            </div>

            {/* Change Indicator Bar */}
            <div className="mt-4">
              <div className="w-full bg-black/20 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${index.changePercent > 0 ? 'bg-green-500' :
                    index.changePercent < 0 ? 'bg-red-500' : 'bg-gray-500'
                    }`}
                  style={{
                    width: `${Math.min(Math.abs(index.changePercent) * 10, 100)}%`,
                    marginLeft: index.changePercent < 0 ? `${100 - Math.min(Math.abs(index.changePercent) * 10, 100)}%` : '0'
                  }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Market Summary */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Market Summary</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Overall Performance */}
          <div className="text-center">
            <div className="text-2xl font-bold text-white mb-2">
              {indexData.length > 0 ?
                (indexData.reduce((sum, index) => sum + index.changePercent, 0) / indexData.length).toFixed(2) + '%' :
                '0.00%'
              }
            </div>
            <div className="text-sm text-gray-400">Average Change</div>
          </div>

          {/* Positive Indices */}
          <div className="text-center">
            <div className="text-2xl font-bold text-green-500 mb-2">
              {indexData.filter(index => index.changePercent > 0).length}
            </div>
            <div className="text-sm text-gray-400">Gaining Indices</div>
          </div>

          {/* Negative Indices */}
          <div className="text-center">
            <div className="text-2xl font-bold text-red-500 mb-2">
              {indexData.filter(index => index.changePercent < 0).length}
            </div>
            <div className="text-sm text-gray-400">Declining Indices</div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {indexData.length === 0 && !loading && (
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Index Data Available</h3>
          <p className="text-gray-500">Check back later for market index updates from Telegram channels.</p>
        </div>
      )}
    </div>
  )
}

export default TelegramIndex
