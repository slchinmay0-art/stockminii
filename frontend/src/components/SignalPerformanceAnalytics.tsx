import { useState, useEffect } from 'react'
import { TrendingUp, Target, BarChart3, DollarSign } from 'lucide-react'
import { useStockStore } from '../store/stockStore'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from 'recharts'

interface SignalPerformance {
  id: string
  symbol: string
  action: 'BUY' | 'SELL' | 'HOLD'
  signalPrice: number
  actualPrice: number
  timestamp: number
  confidence: number
  source: string
  performance: number
  status: 'success' | 'failed' | 'pending'
  holdingPeriod: number // in days
}

type PerformanceAnalyticsPoint = {
  date: string
  performance: number
  successRate: number
  signalCount: number
  timestamp: number
}

type SymbolPerformance = {
  symbol: string
  totalSignals: number
  successfulSignals: number
  totalReturn: number
  avgConfidence: number
  winRate: number
  avgReturn: number
}

type ConfidencePerformance = {
  range: string
  count: number
  avgPerformance: number
  winRate: number
  color: string
}

type PerformanceStats = {
  totalSignals: number
  successfulSignals: number
  failedSignals: number
  avgReturn: number
  winRate: number
  bestSignal: SignalPerformance | null
  worstSignal: SignalPerformance | null
  totalReturn: number
}

const SignalPerformanceAnalytics = () => {
  const { telegramSignals, fetchTelegramSignals } = useStockStore()
  const [performanceData, setPerformanceData] = useState<SignalPerformance[]>([])
  const [selectedPeriod, setSelectedPeriod] = useState('30D')
  const [selectedSymbol, setSelectedSymbol] = useState('ALL')
  const [analyticsData, setAnalyticsData] = useState<PerformanceAnalyticsPoint[]>([])

  useEffect(() => {
    fetchTelegramSignals()
  }, [fetchTelegramSignals])

  useEffect(() => {
    generatePerformanceData()
  }, [telegramSignals])

  useEffect(() => {
    generateAnalyticsData()
  }, [performanceData, selectedPeriod, selectedSymbol])

  const generatePerformanceData = () => {
    // Mock performance data based on signals
    const mockPerformance: SignalPerformance[] = telegramSignals.map((signal, index) => {
      const actualPrice = signal.price + (Math.random() - 0.5) * signal.price * 0.15 // ±7.5% variation
      const performance = ((actualPrice - signal.price) / signal.price) * 100
      const isSuccess = Math.random() > 0.4 // 60% success rate
      
      return {
        ...signal,
        signalPrice: signal.price,
        actualPrice,
        performance: isSuccess ? performance : -Math.abs(performance),
        status: isSuccess ? 'success' : 'failed',
        holdingPeriod: Math.floor(Math.random() * 30) + 1 // 1-30 days
      }
    })
    
    setPerformanceData(mockPerformance)
  }

  const generateAnalyticsData = () => {
    const periods = {
      '7D': 7,
      '30D': 30,
      '90D': 90,
      '1Y': 365
    }
    
    const days = periods[selectedPeriod as keyof typeof periods] || 30
    const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000)
    
    let filteredData = performanceData.filter(signal => signal.timestamp >= cutoffDate)
    
    if (selectedSymbol !== 'ALL') {
      filteredData = filteredData.filter(signal => signal.symbol === selectedSymbol)
    }
    
    // Generate daily performance data
    const dailyData: PerformanceAnalyticsPoint[] = []
    for (let i = days; i >= 0; i--) {
      const date = new Date(Date.now() - (i * 24 * 60 * 60 * 1000))
      const daySignals = filteredData.filter(signal => {
        const signalDate = new Date(signal.timestamp)
        return signalDate.toDateString() === date.toDateString()
      })
      
      const avgPerformance = daySignals.length > 0 
        ? daySignals.reduce((sum, signal) => sum + signal.performance, 0) / daySignals.length
        : 0
      
      const successRate = daySignals.length > 0
        ? (daySignals.filter(s => s.status === 'success').length / daySignals.length) * 100
        : 0
      
      dailyData.push({
        date: date.toLocaleDateString('en-IN', { 
          timeZone: 'Asia/Kolkata',
          month: 'short',
          day: 'numeric'
        }),
        performance: avgPerformance,
        successRate,
        signalCount: daySignals.length,
        timestamp: date.getTime()
      })
    }
    
    setAnalyticsData(dailyData)
  }

  const getPerformanceStats = (): PerformanceStats => {
    const periods = {
      '7D': 7,
      '30D': 30,
      '90D': 90,
      '1Y': 365
    }
    
    const days = periods[selectedPeriod as keyof typeof periods] || 30
    const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000)
    
    let filteredData = performanceData.filter(signal => signal.timestamp >= cutoffDate)
    
    if (selectedSymbol !== 'ALL') {
      filteredData = filteredData.filter(signal => signal.symbol === selectedSymbol)
    }
    
    const totalSignals = filteredData.length
    const successfulSignals = filteredData.filter(s => s.status === 'success').length
    const failedSignals = filteredData.filter(s => s.status === 'failed').length
    
    const totalReturn = filteredData.reduce((sum, signal) => sum + signal.performance, 0)
    const avgReturn = totalSignals > 0 ? totalReturn / totalSignals : 0
    
    const winRate = totalSignals > 0 ? (successfulSignals / totalSignals) * 100 : 0
    
    const bestSignal = filteredData.length > 0
      ? filteredData.reduce((best, signal) => signal.performance > best.performance ? signal : best, filteredData[0])
      : null

    const worstSignal = filteredData.length > 0
      ? filteredData.reduce((worst, signal) => signal.performance < worst.performance ? signal : worst, filteredData[0])
      : null
    
    return {
      totalSignals,
      successfulSignals,
      failedSignals,
      avgReturn,
      winRate,
      bestSignal,
      worstSignal,
      totalReturn
    }
  }

  const getSymbolPerformance = (): SymbolPerformance[] => {
    const symbolStats = performanceData.reduce<Record<string, SymbolPerformance>>((acc, signal) => {
      if (!acc[signal.symbol]) {
        acc[signal.symbol] = {
          symbol: signal.symbol,
          totalSignals: 0,
          successfulSignals: 0,
          totalReturn: 0,
          avgConfidence: 0,
          winRate: 0,
          avgReturn: 0
        }
      }
      
      acc[signal.symbol].totalSignals++
      if (signal.status === 'success') acc[signal.symbol].successfulSignals++
      acc[signal.symbol].totalReturn += signal.performance
      acc[signal.symbol].avgConfidence += signal.confidence
      
      return acc
    }, {})
    
    return Object.values(symbolStats).map((stat) => ({
      ...stat,
      winRate: (stat.successfulSignals / stat.totalSignals) * 100,
      avgReturn: stat.totalReturn / stat.totalSignals,
      avgConfidence: stat.avgConfidence / stat.totalSignals
    })).sort((a, b) => b.avgReturn - a.avgReturn)
  }

  const getConfidencePerformance = (): ConfidencePerformance[] => {
    const confidenceRanges = [
      { range: '0-20%', min: 0, max: 20, signals: [] as SignalPerformance[], color: '#EF4444' },
      { range: '21-40%', min: 21, max: 40, signals: [] as SignalPerformance[], color: '#F97316' },
      { range: '41-60%', min: 41, max: 60, signals: [] as SignalPerformance[], color: '#EAB308' },
      { range: '61-80%', min: 61, max: 80, signals: [] as SignalPerformance[], color: '#22C55E' },
      { range: '81-100%', min: 81, max: 100, signals: [] as SignalPerformance[], color: '#10B981' }
    ]
    
    performanceData.forEach(signal => {
      const range = confidenceRanges.find(r => signal.confidence >= r.min && signal.confidence <= r.max)
      if (range) range.signals.push(signal)
    })
    
    return confidenceRanges.map(range => ({
      range: range.range,
      count: range.signals.length,
      avgPerformance: range.signals.length > 0 
        ? range.signals.reduce((sum, s) => sum + s.performance, 0) / range.signals.length 
        : 0,
      winRate: range.signals.length > 0
        ? (range.signals.filter(s => s.status === 'success').length / range.signals.length) * 100
        : 0,
      color: range.color
    })).filter(item => item.count > 0)
  }

  const stats = getPerformanceStats()
  const symbolPerformance = getSymbolPerformance()
  const confidencePerformance = getConfidencePerformance()

  const getPerformanceColor = (performance: number) => {
    if (performance > 0) return 'text-green-500'
    if (performance < 0) return 'text-red-500'
    return 'text-gray-500'
  }

  const getUniqueSymbols = () => {
    return [...new Set(performanceData.map(signal => signal.symbol))]
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Signal Performance Analytics</h1>
            <p className="text-gray-400">Comprehensive analysis of signal performance and success rates</p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
            >
              <option value="7D">Last 7 Days</option>
              <option value="30D">Last 30 Days</option>
              <option value="90D">Last 90 Days</option>
              <option value="1Y">Last Year</option>
            </select>
            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
            >
              <option value="ALL">All Symbols</option>
              {getUniqueSymbols().map(symbol => (
                <option key={symbol} value={symbol}>{symbol}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Total Signals</span>
            <BarChart3 className="w-5 h-5 text-orange-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{stats.totalSignals}</h3>
          <p className="text-sm text-gray-400">{stats.successfulSignals} successful</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Win Rate</span>
            <Target className="w-5 h-5 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-green-500">{stats.winRate.toFixed(1)}%</h3>
          <p className="text-sm text-gray-400">Success rate</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Avg Return</span>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          <h3 className={`text-2xl font-bold ${getPerformanceColor(stats.avgReturn)}`}>
            {stats.avgReturn > 0 ? '+' : ''}{stats.avgReturn.toFixed(2)}%
          </h3>
          <p className="text-sm text-gray-400">Per signal</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Total Return</span>
            <DollarSign className="w-5 h-5 text-purple-500" />
          </div>
          <h3 className={`text-2xl font-bold ${getPerformanceColor(stats.totalReturn)}`}>
            {stats.totalReturn > 0 ? '+' : ''}{stats.totalReturn.toFixed(2)}%
          </h3>
          <p className="text-sm text-gray-400">Cumulative</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Performance Trend */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Performance Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analyticsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  fontSize={12}
                  tickFormatter={(value) => `${value.toFixed(1)}%`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                  formatter={(value: any) => [`${value.toFixed(2)}%`, 'Performance']}
                />
                <Area
                  type="monotone"
                  dataKey="performance"
                  stroke="#F97316"
                  fill="#F97316"
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Success Rate Trend */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Success Rate Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analyticsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  fontSize={12}
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                  formatter={(value: any) => [`${value.toFixed(1)}%`, 'Success Rate']}
                />
                <Line
                  type="monotone"
                  dataKey="successRate"
                  stroke="#10B981"
                  strokeWidth={3}
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Symbol Performance */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-8">
        <h3 className="text-xl font-semibold text-white mb-6">Symbol Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Symbol</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Signals</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Win Rate</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Avg Return</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Avg Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {symbolPerformance.map((symbol) => (
                <tr key={symbol.symbol} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-medium text-white">{symbol.symbol}</span>
                  </td>
                  <td className="px-6 py-4 text-white">{symbol.totalSignals}</td>
                  <td className="px-6 py-4">
                    <span className={`font-semibold ${
                      symbol.winRate >= 70 ? 'text-green-500' :
                      symbol.winRate >= 50 ? 'text-yellow-500' : 'text-red-500'
                    }`}>
                      {symbol.winRate.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={getPerformanceColor(symbol.avgReturn)}>
                      {symbol.avgReturn > 0 ? '+' : ''}{symbol.avgReturn.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-white">{symbol.avgConfidence.toFixed(1)}%</span>
                      <div className="w-16 bg-black/20 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            symbol.avgConfidence >= 80 ? 'bg-green-500' :
                            symbol.avgConfidence >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${symbol.avgConfidence}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confidence vs Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Confidence vs Performance</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={confidencePerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="range" 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  fontSize={12}
                  tickFormatter={(value) => `${value.toFixed(1)}%`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                  formatter={(value: any) => [`${value.toFixed(2)}%`, 'Avg Performance']}
                />
                <Bar dataKey="avgPerformance" fill="#F97316" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Best & Worst Signals</h3>
          <div className="space-y-4">
            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                    <span className="text-green-500 font-semibold">Best Signal</span>
                <span className="text-green-500 font-bold">
                  {stats.bestSignal ? `+${stats.bestSignal.performance.toFixed(2)}%` : 'N/A'}
                </span>
              </div>
              <div className="text-sm text-gray-300">
                {stats.bestSignal
                  ? `${stats.bestSignal.symbol} • ${stats.bestSignal.action} • ${stats.bestSignal.confidence}% confidence`
                  : 'Insufficient data'}
              </div>
            </div>
            
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-red-500 font-semibold">Worst Signal</span>
                <span className="text-red-500 font-bold">
                  {stats.worstSignal ? `${stats.worstSignal.performance.toFixed(2)}%` : 'N/A'}
                </span>
              </div>
              <div className="text-sm text-gray-300">
                {stats.worstSignal
                  ? `${stats.worstSignal.symbol} • ${stats.worstSignal.action} • ${stats.worstSignal.confidence}% confidence`
                  : 'Insufficient data'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {performanceData.length === 0 && (
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Performance Data Available</h3>
          <p className="text-gray-500">Performance analytics will appear here once signal data is available.</p>
        </div>
      )}
    </div>
  )
}

export default SignalPerformanceAnalytics
