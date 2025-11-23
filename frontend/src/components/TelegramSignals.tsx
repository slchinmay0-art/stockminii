import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Clock, Target, Filter, Search } from 'lucide-react'
import axios from 'axios'
import StockSearch from './StockSearch'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002'

interface TelegramSignal {
  id: string
  symbol: string
  action: 'BUY' | 'SELL' | 'HOLD'
  price: number
  timestamp: number
  confidence: number
  source: string
  message?: string
}

const TelegramSignals = () => {
  const [signals, setSignals] = useState<TelegramSignal[]>([])
  const [loading, setLoading] = useState(true)
  const [filteredSignals, setFilteredSignals] = useState<TelegramSignal[]>([])
  const [filters, setFilters] = useState({
    action: 'ALL',
    symbol: '',
    minConfidence: 0
  })

  useEffect(() => {
    fetchSignals()
    // Set up polling for real-time updates
    const interval = setInterval(fetchSignals, 30000) // Every 30 seconds
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    applyFilters()
  }, [signals, filters])

  const fetchSignals = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/telegram/signals`)
      setSignals(response.data.data || [])
    } catch (error) {
      console.error('Error fetching Telegram signals:', error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = signals

    if (filters.action !== 'ALL') {
      filtered = filtered.filter(signal => signal.action === filters.action)
    }

    if (filters.symbol) {
      filtered = filtered.filter(signal =>
        signal.symbol.toLowerCase().includes(filters.symbol.toLowerCase())
      )
    }

    if (filters.minConfidence > 0) {
      filtered = filtered.filter(signal => signal.confidence >= filters.minConfidence)
    }

    setFilteredSignals(filtered)
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'BUY':
        return <TrendingUp className="w-5 h-5 text-green-500" />
      case 'SELL':
        return <TrendingDown className="w-5 h-5 text-red-500" />
      default:
        return <Target className="w-5 h-5 text-yellow-500" />
    }
  }

  const getActionColor = (action: string) => {
    switch (action) {
      case 'BUY':
        return 'bg-green-500/20 border-green-500/30 text-green-500'
      case 'SELL':
        return 'bg-red-500/20 border-red-500/30 text-red-500'
      default:
        return 'bg-yellow-500/20 border-yellow-500/30 text-yellow-500'
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-500'
    if (confidence >= 60) return 'text-yellow-500'
    return 'text-red-500'
  }

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short'
    })
  }

  if (loading) {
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
        <h1 className="text-3xl font-bold text-white mb-2">Telegram Signals</h1>
        <p className="text-gray-400">Real-time trading signals from Telegram channels</p>
      </div>

      {/* Global Stock Search */}
      <div className="mb-6">
        <StockSearch />
      </div>

      {/* Filters */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <h3 className="text-lg font-semibold text-white">Filters</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Action Filter */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Action</label>
            <select
              value={filters.action}
              onChange={(e) => setFilters({ ...filters, action: e.target.value })}
              className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
            >
              <option value="ALL">All Actions</option>
              <option value="BUY">Buy Signals</option>
              <option value="SELL">Sell Signals</option>
              <option value="HOLD">Hold Signals</option>
            </select>
          </div>

          {/* Symbol Filter */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Symbol</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search symbol..."
                value={filters.symbol}
                onChange={(e) => setFilters({ ...filters, symbol: e.target.value })}
                className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-3 py-2 text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {/* Confidence Filter */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Min Confidence</label>
            <select
              value={filters.minConfidence}
              onChange={(e) => setFilters({ ...filters, minConfidence: Number(e.target.value) })}
              className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
            >
              <option value={0}>All Levels</option>
              <option value={60}>60%+</option>
              <option value={70}>70%+</option>
              <option value={80}>80%+</option>
              <option value={90}>90%+</option>
            </select>
          </div>

          {/* Stats */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Total Signals</label>
            <div className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white">
              {filteredSignals.length} / {signals.length}
            </div>
          </div>
        </div>
      </div>

      {/* Signals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSignals.map((signal) => (
          <div
            key={signal.id}
            className={`bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-colors ${getActionColor(signal.action)}`}
          >
            {/* Signal Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                {getActionIcon(signal.action)}
                <div>
                  <h3 className="font-semibold text-lg">{signal.symbol}</h3>
                  <p className="text-sm opacity-75">{signal.action}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold">₹{signal.price.toFixed(2)}</div>
                <div className={`text-sm font-medium ${getConfidenceColor(signal.confidence)}`}>
                  {signal.confidence}% confidence
                </div>
              </div>
            </div>

            {/* Signal Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="opacity-75">Source:</span>
                <span className="font-medium">{signal.source}</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="opacity-75">Time:</span>
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{formatTimestamp(signal.timestamp)}</span>
                </div>
              </div>

              {signal.message && (
                <div className="mt-4 p-3 bg-black/20 rounded-lg">
                  <p className="text-sm opacity-90">{signal.message}</p>
                </div>
              )}

              {/* Confidence Bar */}
              <div className="mt-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="opacity-75">Confidence</span>
                  <span className={getConfidenceColor(signal.confidence)}>{signal.confidence}%</span>
                </div>
                <div className="w-full bg-black/20 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${signal.confidence >= 80 ? 'bg-green-500' :
                      signal.confidence >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                    style={{ width: `${signal.confidence}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredSignals.length === 0 && !loading && (
        <div className="text-center py-12">
          <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Signals Found</h3>
          <p className="text-gray-500">Try adjusting your filters or check back later for new signals.</p>
        </div>
      )}
    </div>
  )
}

export default TelegramSignals
