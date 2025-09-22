import { useState, useEffect } from 'react'
import { Calendar, Clock, TrendingUp, TrendingDown, Target, BarChart3, Download, Filter } from 'lucide-react'
import { useStockStore } from '../store/stockStore'

interface SignalHistory {
  id: string
  symbol: string
  action: 'BUY' | 'SELL' | 'HOLD'
  price: number
  timestamp: number
  confidence: number
  source: string
  message?: string
  actualPrice?: number
  performance?: number
  status: 'pending' | 'success' | 'failed'
}

const SignalHistory = () => {
  const { telegramSignals, fetchTelegramSignals } = useStockStore()
  const [signalHistory, setSignalHistory] = useState<SignalHistory[]>([])
  const [filteredHistory, setFilteredHistory] = useState<SignalHistory[]>([])
  const [filters, setFilters] = useState({
    symbol: '',
    action: 'ALL',
    status: 'ALL',
    dateRange: { start: '', end: '' }
  })
  const [selectedPeriod, setSelectedPeriod] = useState('30D')

  useEffect(() => {
    fetchTelegramSignals()
    loadSignalHistory()
  }, [fetchTelegramSignals])

  useEffect(() => {
    applyFilters()
  }, [signalHistory, filters])

  const loadSignalHistory = () => {
    // In a real app, this would load from a database
    // For now, we'll simulate historical data
    const mockHistory: SignalHistory[] = telegramSignals.map((signal, index) => ({
      ...signal,
      actualPrice: signal.price + (Math.random() - 0.5) * signal.price * 0.1, // ±5% variation
      performance: Math.random() > 0.6 ? (Math.random() - 0.3) * 100 : undefined, // 40% success rate
      status: Math.random() > 0.6 ? 'success' : Math.random() > 0.3 ? 'failed' : 'pending'
    }))
    
    setSignalHistory(mockHistory)
  }

  const applyFilters = () => {
    let filtered = [...signalHistory]

    if (filters.symbol) {
      filtered = filtered.filter(signal => 
        signal.symbol.toLowerCase().includes(filters.symbol.toLowerCase())
      )
    }

    if (filters.action !== 'ALL') {
      filtered = filtered.filter(signal => signal.action === filters.action)
    }

    if (filters.status !== 'ALL') {
      filtered = filtered.filter(signal => signal.status === filters.status)
    }

    if (filters.dateRange.start) {
      const startDate = new Date(filters.dateRange.start).getTime()
      filtered = filtered.filter(signal => signal.timestamp >= startDate)
    }

    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end).getTime()
      filtered = filtered.filter(signal => signal.timestamp <= endDate)
    }

    setFilteredHistory(filtered)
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-500 bg-green-500/20 border-green-500/30'
      case 'failed':
        return 'text-red-500 bg-red-500/20 border-red-500/30'
      default:
        return 'text-yellow-500 bg-yellow-500/20 border-yellow-500/30'
    }
  }

  const getPerformanceColor = (performance?: number) => {
    if (!performance) return 'text-gray-500'
    if (performance > 0) return 'text-green-500'
    if (performance < 0) return 'text-red-500'
    return 'text-gray-500'
  }

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const getHistoryStats = () => {
    const total = filteredHistory.length
    const successful = filteredHistory.filter(s => s.status === 'success').length
    const failed = filteredHistory.filter(s => s.status === 'failed').length
    const pending = filteredHistory.filter(s => s.status === 'pending').length
    
    const successRate = total > 0 ? (successful / total) * 100 : 0
    const avgPerformance = filteredHistory
      .filter(s => s.performance !== undefined)
      .reduce((sum, s) => sum + (s.performance || 0), 0) / 
      filteredHistory.filter(s => s.performance !== undefined).length || 0

    return { total, successful, failed, pending, successRate, avgPerformance }
  }

  const exportHistory = () => {
    const csvContent = [
      ['Symbol', 'Action', 'Price', 'Actual Price', 'Performance', 'Confidence', 'Status', 'Date', 'Source'].join(','),
      ...filteredHistory.map(signal => [
        signal.symbol,
        signal.action,
        signal.price.toFixed(2),
        signal.actualPrice?.toFixed(2) || 'N/A',
        signal.performance?.toFixed(2) || 'N/A',
        signal.confidence,
        signal.status,
        new Date(signal.timestamp).toLocaleDateString(),
        signal.source
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `signal-history-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const stats = getHistoryStats()

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Signal History</h1>
            <p className="text-gray-400">Track and analyze signal performance over time</p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={exportHistory}
              className="flex items-center space-x-2 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-500 px-4 py-2 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Total Signals</span>
            <BarChart3 className="w-5 h-5 text-orange-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{stats.total}</h3>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Success Rate</span>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-green-500">{stats.successRate.toFixed(1)}%</h3>
          <p className="text-sm text-gray-400">{stats.successful} successful</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Failed Signals</span>
            <TrendingDown className="w-5 h-5 text-red-500" />
          </div>
          <h3 className="text-2xl font-bold text-red-500">{stats.failed}</h3>
          <p className="text-sm text-gray-400">{stats.pending} pending</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Avg Performance</span>
            <Target className="w-5 h-5 text-blue-500" />
          </div>
          <h3 className={`text-2xl font-bold ${getPerformanceColor(stats.avgPerformance)}`}>
            {stats.avgPerformance > 0 ? '+' : ''}{stats.avgPerformance.toFixed(1)}%
          </h3>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <h3 className="text-lg font-semibold text-white">Filters</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Symbol</label>
            <input
              type="text"
              placeholder="Search symbol..."
              value={filters.symbol}
              onChange={(e) => setFilters({ ...filters, symbol: e.target.value })}
              className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
            />
          </div>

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

          <div>
            <label className="block text-sm text-gray-400 mb-2">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
            >
              <option value="ALL">All Status</option>
              <option value="success">Successful</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
            </select>
          </div>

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
      </div>

      {/* History Table */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Symbol</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Action</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Signal Price</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Actual Price</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Performance</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Confidence</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Status</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Date</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredHistory.map((signal) => (
                <tr key={signal.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      {getActionIcon(signal.action)}
                      <span className="font-medium text-white">{signal.symbol}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      signal.action === 'BUY' ? 'bg-green-500/20 text-green-500' :
                      signal.action === 'SELL' ? 'bg-red-500/20 text-red-500' :
                      'bg-yellow-500/20 text-yellow-500'
                    }`}>
                      {signal.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-white">₹{signal.price.toFixed(2)}</td>
                  <td className="px-6 py-4 text-white">
                    {signal.actualPrice ? `₹${signal.actualPrice.toFixed(2)}` : 'N/A'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={getPerformanceColor(signal.performance)}>
                      {signal.performance ? 
                        `${signal.performance > 0 ? '+' : ''}${signal.performance.toFixed(2)}%` : 
                        'N/A'
                      }
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-white">{signal.confidence}%</span>
                      <div className="w-16 bg-black/20 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            signal.confidence >= 80 ? 'bg-green-500' :
                            signal.confidence >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${signal.confidence}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(signal.status)}`}>
                      {signal.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">
                    {formatTimestamp(signal.timestamp)}
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{signal.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Empty State */}
      {filteredHistory.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No History Found</h3>
          <p className="text-gray-500">Try adjusting your filters or check back later for signal history.</p>
        </div>
      )}
    </div>
  )
}

export default SignalHistory
