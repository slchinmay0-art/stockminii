import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, BarChart3, Activity, RefreshCw, Calendar, Filter } from 'lucide-react'
import { useStockStore } from '../store/stockStore'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

const IndexOverview = () => {
  const { telegramIndexData, fetchTelegramIndexData, telegramLoading } = useStockStore()
  const [selectedPeriod, setSelectedPeriod] = useState('1D')
  const [selectedIndices, setSelectedIndices] = useState<string[]>([])
  const [chartData, setChartData] = useState<any[]>([])

  useEffect(() => {
    fetchTelegramIndexData()
    // Set up polling for real-time updates
    const interval = setInterval(fetchTelegramIndexData, 30000)
    return () => clearInterval(interval)
  }, [fetchTelegramIndexData])

  useEffect(() => {
    // Generate mock historical data for charts
    generateChartData()
  }, [selectedPeriod, selectedIndices])

  const generateChartData = () => {
    const periods = {
      '1D': 24,
      '1W': 7,
      '1M': 30,
      '3M': 90
    }
    
    const hours = periods[selectedPeriod as keyof typeof periods] || 24
    const data = []
    
    for (let i = hours; i >= 0; i--) {
      const timestamp = Date.now() - (i * 60 * 60 * 1000)
      const dataPoint: any = {
        time: new Date(timestamp).toLocaleTimeString('en-IN', { 
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit'
        }),
        timestamp
      }
      
      telegramIndexData.forEach(index => {
        if (selectedIndices.length === 0 || selectedIndices.includes(index.index)) {
          const baseValue = index.value
          const variation = (Math.random() - 0.5) * baseValue * 0.02 // 2% variation
          dataPoint[index.index] = baseValue + variation
        }
      })
      
      data.push(dataPoint)
    }
    
    setChartData(data)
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

  const formatValue = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }

  const formatChangePercent = (changePercent: number) => {
    const sign = changePercent >= 0 ? '+' : ''
    return `${sign}${changePercent.toFixed(2)}%`
  }

  const toggleIndexSelection = (indexName: string) => {
    setSelectedIndices(prev => 
      prev.includes(indexName) 
        ? prev.filter(name => name !== indexName)
        : [...prev, indexName]
    )
  }

  if (telegramLoading && telegramIndexData.length === 0) {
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
            <h1 className="text-3xl font-bold text-white mb-2">Index Overview</h1>
            <p className="text-gray-400">Comprehensive market index analysis and trends</p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={fetchTelegramIndexData}
              disabled={telegramLoading}
              className="flex items-center space-x-2 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-500 px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${telegramLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <h3 className="text-lg font-semibold text-white">Chart Controls</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Time Period */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Time Period</label>
            <div className="flex space-x-2">
              {['1D', '1W', '1M', '3M'].map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedPeriod === period
                      ? 'bg-orange-500 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          {/* Index Selection */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Select Indices</label>
            <div className="flex flex-wrap gap-2">
              {telegramIndexData.map((index) => (
                <button
                  key={index.index}
                  onClick={() => toggleIndexSelection(index.index)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedIndices.includes(index.index)
                      ? 'bg-orange-500 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  {index.index}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Index Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {telegramIndexData.map((index) => (
          <div
            key={index.index}
            className={`bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-colors ${
              index.changePercent > 0 ? 'border-green-500/30' :
              index.changePercent < 0 ? 'border-red-500/30' : 'border-gray-500/30'
            }`}
          >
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

            <div className="mb-4">
              <div className="text-3xl font-bold text-white mb-1">
                ₹{formatValue(index.value)}
              </div>
              <div className="flex items-center space-x-2">
                <span className={`text-lg font-semibold ${getChangeColor(index.changePercent)}`}>
                  {formatChangePercent(index.changePercent)}
                </span>
                <span className={`text-sm ${getChangeColor(index.changePercent)}`}>
                  ({index.change > 0 ? '+' : ''}{index.change.toFixed(2)})
                </span>
              </div>
            </div>

            {/* Performance Bar */}
            <div className="w-full bg-black/20 rounded-full h-2 mb-4">
              <div
                className={`h-2 rounded-full ${
                  index.changePercent > 0 ? 'bg-green-500' :
                  index.changePercent < 0 ? 'bg-red-500' : 'bg-gray-500'
                }`}
                style={{ 
                  width: `${Math.min(Math.abs(index.changePercent) * 10, 100)}%`,
                  marginLeft: index.changePercent < 0 ? `${100 - Math.min(Math.abs(index.changePercent) * 10, 100)}%` : '0'
                }}
              ></div>
            </div>

            <div className="text-xs text-gray-400">
              Updated: {new Date(index.timestamp).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Line Chart */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Index Performance</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="time" 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  fontSize={12}
                  tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                  formatter={(value: any) => [`₹${formatValue(value)}`, '']}
                />
                {telegramIndexData.map((index, i) => (
                  <Line
                    key={index.index}
                    type="monotone"
                    dataKey={index.index}
                    stroke={i === 0 ? '#F97316' : i === 1 ? '#10B981' : '#3B82F6'}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Volume Chart */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Market Activity</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="time" 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
                <Bar dataKey="volume" fill="#F97316" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Market Summary */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-6">Market Summary</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-white mb-2">
              {telegramIndexData.length > 0 ? 
                (telegramIndexData.reduce((sum, index) => sum + index.changePercent, 0) / telegramIndexData.length).toFixed(2) + '%' : 
                '0.00%'
              }
            </div>
            <div className="text-sm text-gray-400">Average Change</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-green-500 mb-2">
              {telegramIndexData.filter(index => index.changePercent > 0).length}
            </div>
            <div className="text-sm text-gray-400">Gaining Indices</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-red-500 mb-2">
              {telegramIndexData.filter(index => index.changePercent < 0).length}
            </div>
            <div className="text-sm text-gray-400">Declining Indices</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-orange-500 mb-2">
              {telegramIndexData.length}
            </div>
            <div className="text-sm text-gray-400">Total Indices</div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {telegramIndexData.length === 0 && !telegramLoading && (
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Index Data Available</h3>
          <p className="text-gray-500">Check back later for market index updates from Telegram channels.</p>
        </div>
      )}
    </div>
  )
}

export default IndexOverview
