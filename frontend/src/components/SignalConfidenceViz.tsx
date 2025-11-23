import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Target, BarChart3, Activity } from 'lucide-react'
import { useStockStore } from '../store/stockStore'
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line } from 'recharts'

type ConfidenceRange = {
  range: string
  min: number
  max: number
  count: number
  color: string
}

type ConfidenceStats = {
  average: number
  high: number
  medium: number
  low: number
  total: number
}

const SignalConfidenceViz = () => {
  const { telegramSignals, fetchTelegramSignals } = useStockStore()
  const [selectedPeriod, setSelectedPeriod] = useState('7D')
  const [chartData, setChartData] = useState<ConfidenceRange[]>([])

  useEffect(() => {
    fetchTelegramSignals()
  }, [fetchTelegramSignals])

  useEffect(() => {
    generateChartData()
  }, [telegramSignals, selectedPeriod])

  const generateChartData = () => {
    const periods = {
      '1D': 1,
      '7D': 7,
      '30D': 30,
      '90D': 90
    }
    
    const days = periods[selectedPeriod as keyof typeof periods] || 7
    const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000)
    
    const filteredSignals = telegramSignals.filter(signal => signal.timestamp >= cutoffDate)
    
    // Confidence distribution data
    const confidenceRanges: ConfidenceRange[] = [
      { range: '0-20%', min: 0, max: 20, count: 0, color: '#EF4444' },
      { range: '21-40%', min: 21, max: 40, count: 0, color: '#F97316' },
      { range: '41-60%', min: 41, max: 60, count: 0, color: '#EAB308' },
      { range: '61-80%', min: 61, max: 80, count: 0, color: '#22C55E' },
      { range: '81-100%', min: 81, max: 100, count: 0, color: '#10B981' }
    ]
    
    filteredSignals.forEach(signal => {
      const range = confidenceRanges.find(r => signal.confidence >= r.min && signal.confidence <= r.max)
      if (range) range.count++
    })
    
    setChartData(confidenceRanges.filter(r => r.count > 0))
  }

  const getConfidenceStats = (): ConfidenceStats => {
    const totalSignals = telegramSignals.length
    if (totalSignals === 0) return { average: 0, high: 0, medium: 0, low: 0, total: 0 }
    
    const average = telegramSignals.reduce((sum, signal) => sum + signal.confidence, 0) / totalSignals
    const high = telegramSignals.filter(s => s.confidence >= 80).length
    const medium = telegramSignals.filter(s => s.confidence >= 60 && s.confidence < 80).length
    const low = telegramSignals.filter(s => s.confidence < 60).length
    
    return { average, high, medium, low, total: totalSignals }
  }

  const getActionStats = () => {
    const buySignals = telegramSignals.filter(s => s.action === 'BUY')
    const sellSignals = telegramSignals.filter(s => s.action === 'SELL')
    const holdSignals = telegramSignals.filter(s => s.action === 'HOLD')
    
    return [
      { name: 'BUY', value: buySignals.length, color: '#22C55E' },
      { name: 'SELL', value: sellSignals.length, color: '#EF4444' },
      { name: 'HOLD', value: holdSignals.length, color: '#EAB308' }
    ].filter(item => item.value > 0)
  }

  const getConfidenceTrendData = () => {
    const periods = {
      '1D': 24,
      '7D': 7,
      '30D': 30,
      '90D': 90
    }
    
    const hours = periods[selectedPeriod as keyof typeof periods] || 7
    const data = []
    
    for (let i = hours; i >= 0; i--) {
      const timestamp = Date.now() - (i * 24 * 60 * 60 * 1000)
      const daySignals = telegramSignals.filter(signal => {
        const signalDate = new Date(signal.timestamp)
        const targetDate = new Date(timestamp)
        return signalDate.toDateString() === targetDate.toDateString()
      })
      
      const averageConfidence = daySignals.length > 0 
        ? daySignals.reduce((sum, signal) => sum + signal.confidence, 0) / daySignals.length
        : 0
      
      data.push({
        date: new Date(timestamp).toLocaleDateString('en-IN', { 
          timeZone: 'Asia/Kolkata',
          month: 'short',
          day: 'numeric'
        }),
        confidence: averageConfidence,
        signals: daySignals.length
      })
    }
    
    return data
  }

  const stats = getConfidenceStats()
  const actionStats = getActionStats()
  const trendData = getConfidenceTrendData()

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Signal Confidence Visualization</h1>
            <p className="text-gray-400">Analyze signal confidence patterns and trends</p>
          </div>
          <div className="flex space-x-2">
            {['1D', '7D', '30D', '90D'].map((period) => (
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
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Average Confidence</span>
            <BarChart3 className="w-5 h-5 text-orange-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{stats.average.toFixed(1)}%</h3>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">High Confidence</span>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-green-500">{stats.high}</h3>
          <p className="text-sm text-gray-400">{stats.total > 0 ? ((stats.high / stats.total) * 100).toFixed(1) : 0}% of total</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Medium Confidence</span>
            <Activity className="w-5 h-5 text-yellow-500" />
          </div>
          <h3 className="text-2xl font-bold text-yellow-500">{stats.medium}</h3>
          <p className="text-sm text-gray-400">{stats.total > 0 ? ((stats.medium / stats.total) * 100).toFixed(1) : 0}% of total</p>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Low Confidence</span>
            <TrendingDown className="w-5 h-5 text-red-500" />
          </div>
          <h3 className="text-2xl font-bold text-red-500">{stats.low}</h3>
          <p className="text-sm text-gray-400">{stats.total > 0 ? ((stats.low / stats.total) * 100).toFixed(1) : 0}% of total</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Confidence Distribution Pie Chart */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Confidence Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="count"
                  label={({ range, count }) => `${range}: ${count}`}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action Distribution */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Signal Actions</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={actionStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="name" 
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
                <Bar dataKey="value" fill="#F97316" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Confidence Trend */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-8">
        <h3 className="text-xl font-semibold text-white mb-6">Confidence Trend Over Time</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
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
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
                formatter={(value: any, name: string) => [
                  name === 'confidence' ? `${value.toFixed(1)}%` : value,
                  name === 'confidence' ? 'Avg Confidence' : 'Signals'
                ]}
              />
              <Line 
                type="monotone" 
                dataKey="confidence" 
                stroke="#F97316" 
                strokeWidth={3}
                dot={{ fill: '#F97316', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Confidence Insights */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-6">Confidence Insights</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Top Performing Signals</h4>
            <div className="space-y-3">
              {telegramSignals
                .filter(s => s.confidence >= 90)
                .slice(0, 5)
                .map((signal) => (
                  <div key={signal.id} className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {signal.action === 'BUY' ? (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      ) : signal.action === 'SELL' ? (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      ) : (
                        <Target className="w-4 h-4 text-yellow-500" />
                      )}
                      <span className="font-medium text-white">{signal.symbol}</span>
                    </div>
                    <span className="text-green-500 font-semibold">{signal.confidence}%</span>
                  </div>
                ))}
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white mb-4">Confidence Recommendations</h4>
            <div className="space-y-3">
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <p className="text-sm text-blue-400">
                  <strong>High Confidence Signals:</strong> Focus on signals with 80%+ confidence for better success rates.
                </p>
              </div>
              <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <p className="text-sm text-yellow-400">
                  <strong>Medium Confidence:</strong> Use additional analysis before acting on 60-80% confidence signals.
                </p>
              </div>
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-sm text-red-400">
                  <strong>Low Confidence:</strong> Avoid signals below 60% confidence or use with extreme caution.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {telegramSignals.length === 0 && (
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Signal Data Available</h3>
          <p className="text-gray-500">Signal confidence analysis will appear here once signals are available.</p>
        </div>
      )}
    </div>
  )
}

export default SignalConfidenceViz
