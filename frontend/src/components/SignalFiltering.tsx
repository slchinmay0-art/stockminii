import { useState, useEffect } from 'react'
import { Search, Filter, Calendar, TrendingUp, TrendingDown, Target, Clock, X } from 'lucide-react'
import { useStockStore } from '../store/stockStore'

interface SignalFilters {
  search: string
  action: string
  symbol: string
  confidence: { min: number; max: number }
  dateRange: { start: string; end: string }
  source: string
}

const SignalFiltering = () => {
  const { telegramSignals, fetchTelegramSignals } = useStockStore()
  const [filteredSignals, setFilteredSignals] = useState(telegramSignals)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<SignalFilters>({
    search: '',
    action: 'ALL',
    symbol: '',
    confidence: { min: 0, max: 100 },
    dateRange: { start: '', end: '' },
    source: ''
  })

  useEffect(() => {
    fetchTelegramSignals()
  }, [fetchTelegramSignals])

  useEffect(() => {
    applyFilters()
  }, [telegramSignals, filters])

  const applyFilters = () => {
    let filtered = [...telegramSignals]

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(signal => 
        signal.symbol.toLowerCase().includes(searchLower) ||
        signal.source.toLowerCase().includes(searchLower) ||
        (signal.message && signal.message.toLowerCase().includes(searchLower))
      )
    }

    // Action filter
    if (filters.action !== 'ALL') {
      filtered = filtered.filter(signal => signal.action === filters.action)
    }

    // Symbol filter
    if (filters.symbol) {
      filtered = filtered.filter(signal => 
        signal.symbol.toLowerCase().includes(filters.symbol.toLowerCase())
      )
    }

    // Confidence filter
    filtered = filtered.filter(signal => 
      signal.confidence >= filters.confidence.min && 
      signal.confidence <= filters.confidence.max
    )

    // Date range filter
    if (filters.dateRange.start) {
      const startDate = new Date(filters.dateRange.start).getTime()
      filtered = filtered.filter(signal => signal.timestamp >= startDate)
    }
    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end).getTime()
      filtered = filtered.filter(signal => signal.timestamp <= endDate)
    }

    // Source filter
    if (filters.source) {
      filtered = filtered.filter(signal => 
        signal.source.toLowerCase().includes(filters.source.toLowerCase())
      )
    }

    setFilteredSignals(filtered)
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      action: 'ALL',
      symbol: '',
      confidence: { min: 0, max: 100 },
      dateRange: { start: '', end: '' },
      source: ''
    })
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'BUY':
        return <TrendingUp className="w-4 h-4 text-green-500" />
      case 'SELL':
        return <TrendingDown className="w-4 h-4 text-red-500" />
      default:
        return <Target className="w-4 h-4 text-yellow-500" />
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

  const getUniqueSymbols = () => {
    return [...new Set(telegramSignals.map(signal => signal.symbol))]
  }

  const getUniqueSources = () => {
    return [...new Set(telegramSignals.map(signal => signal.source))]
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Signal Filtering & Search</h1>
        <p className="text-gray-400">Advanced filtering and search for Telegram signals</p>
      </div>

      {/* Search and Filter Controls */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search signals..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-500 px-4 py-3 rounded-lg transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-400">
              Showing {filteredSignals.length} of {telegramSignals.length} signals
            </div>
            <button
              onClick={clearFilters}
              className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6 border-t border-white/10">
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
              <select
                value={filters.symbol}
                onChange={(e) => setFilters({ ...filters, symbol: e.target.value })}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
              >
                <option value="">All Symbols</option>
                {getUniqueSymbols().map(symbol => (
                  <option key={symbol} value={symbol}>{symbol}</option>
                ))}
              </select>
            </div>

            {/* Source Filter */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">Source</label>
              <select
                value={filters.source}
                onChange={(e) => setFilters({ ...filters, source: e.target.value })}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
              >
                <option value="">All Sources</option>
                {getUniqueSources().map(source => (
                  <option key={source} value={source}>{source}</option>
                ))}
              </select>
            </div>

            {/* Confidence Range */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">Confidence Range</label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  min="0"
                  max="100"
                  value={filters.confidence.min}
                  onChange={(e) => setFilters({ 
                    ...filters, 
                    confidence: { ...filters.confidence, min: Number(e.target.value) }
                  })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                />
                <input
                  type="number"
                  placeholder="Max"
                  min="0"
                  max="100"
                  value={filters.confidence.max}
                  onChange={(e) => setFilters({ 
                    ...filters, 
                    confidence: { ...filters.confidence, max: Number(e.target.value) }
                  })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">Date Range</label>
              <div className="flex space-x-2">
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => setFilters({ 
                    ...filters, 
                    dateRange: { ...filters.dateRange, start: e.target.value }
                  })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
                />
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => setFilters({ 
                    ...filters, 
                    dateRange: { ...filters.dateRange, end: e.target.value }
                  })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filtered Signals */}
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
                    className={`h-2 rounded-full ${
                      signal.confidence >= 80 ? 'bg-green-500' :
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
      {filteredSignals.length === 0 && (
        <div className="text-center py-12">
          <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Signals Found</h3>
          <p className="text-gray-500">Try adjusting your filters or search terms.</p>
        </div>
      )}
    </div>
  )
}

export default SignalFiltering
