import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, TrendingDown, Activity, RefreshCw, Filter, Download } from 'lucide-react'
import { useStockStore } from '../store/stockStore'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ScatterChart, Scatter, ComposedChart, Area, AreaChart } from 'recharts'

const IndexComparisonCharts = () => {
  const { telegramIndexData, fetchTelegramIndexData, telegramLoading } = useStockStore()
  const [selectedIndices, setSelectedIndices] = useState<string[]>([])
  const [chartType, setChartType] = useState<'line' | 'bar' | 'area' | 'scatter'>('line')
  const [comparisonData, setComparisonData] = useState<any[]>([])
  const [correlationData, setCorrelationData] = useState<any[]>([])

  useEffect(() => {
    fetchTelegramIndexData()
  }, [fetchTelegramIndexData])

  useEffect(() => {
    generateComparisonData()
    generateCorrelationData()
  }, [telegramIndexData, selectedIndices])

  const generateComparisonData = () => {
    const periods = 30 // Last 30 days
    const data = []
    
    for (let i = periods; i >= 0; i--) {
      const timestamp = Date.now() - (i * 24 * 60 * 60 * 1000)
      const dataPoint: any = {
        date: new Date(timestamp).toLocaleDateString('en-IN', { 
          timeZone: 'Asia/Kolkata',
          month: 'short',
          day: 'numeric'
        }),
        timestamp
      }
      
      telegramIndexData.forEach(index => {
        if (selectedIndices.length === 0 || selectedIndices.includes(index.index)) {
          const baseValue = index.value
          const dailyVariation = (Math.random() - 0.5) * baseValue * 0.02 // 2% daily variation
          const trendFactor = Math.sin(i / 10) * 0.01 // Long-term trend
          dataPoint[index.index] = baseValue + dailyVariation + (baseValue * trendFactor)
        }
      })
      
      data.push(dataPoint)
    }
    
    setComparisonData(data)
  }

  const generateCorrelationData = () => {
    const indices = telegramIndexData.map(index => index.index)
    const correlations = []
    
    for (let i = 0; i < indices.length; i++) {
      for (let j = i + 1; j < indices.length; j++) {
        const correlation = Math.random() * 2 - 1 // Random correlation between -1 and 1
        correlations.push({
          index1: indices[i],
          index2: indices[j],
          correlation: correlation,
          strength: Math.abs(correlation),
          direction: correlation > 0 ? 'positive' : 'negative'
        })
      }
    }
    
    setCorrelationData(correlations)
  }

  const toggleIndexSelection = (indexName: string) => {
    setSelectedIndices(prev => 
      prev.includes(indexName) 
        ? prev.filter(name => name !== indexName)
        : [...prev, indexName]
    )
  }

  const getChangeIcon = (changePercent: number) => {
    if (changePercent > 0) {
      return <TrendingUp className="w-4 h-4 text-green-500" />
    } else if (changePercent < 0) {
      return <TrendingDown className="w-4 h-4 text-red-500" />
    }
    return <Activity className="w-4 h-4 text-gray-500" />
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

  const getChartColors = () => {
    return ['#F97316', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6', '#F59E0B']
  }

  const exportChartData = () => {
    const csvContent = [
      ['Date', ...telegramIndexData.map(index => index.index)].join(','),
      ...comparisonData.map(dataPoint => [
        dataPoint.date,
        ...telegramIndexData.map(index => dataPoint[index.index]?.toFixed(2) || 'N/A')
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `index-comparison-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Index Comparison Charts</h1>
            <p className="text-gray-400">Compare and analyze market indices performance</p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={exportChartData}
              className="flex items-center space-x-2 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-500 px-4 py-2 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export Data</span>
            </button>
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
          {/* Chart Type */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Chart Type</label>
            <div className="flex space-x-2">
              {[
                { value: 'line', label: 'Line' },
                { value: 'bar', label: 'Bar' },
                { value: 'area', label: 'Area' },
                { value: 'scatter', label: 'Scatter' }
              ].map((type) => (
                <button
                  key={type.value}
                  onClick={() => setChartType(type.value as any)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    chartType === type.value
                      ? 'bg-orange-500 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  {type.label}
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
        {telegramIndexData.map((index, indexIdx) => (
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
              </div>
            </div>

            {/* Performance Bar */}
            <div className="w-full bg-black/20 rounded-full h-2">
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
          </div>
        ))}
      </div>

      {/* Main Comparison Chart */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-8">
        <h3 className="text-xl font-semibold text-white mb-6">Index Performance Comparison</h3>
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'line' ? (
              <LineChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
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
                    stroke={getChartColors()[i % getChartColors().length]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            ) : chartType === 'bar' ? (
              <BarChart data={comparisonData.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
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
                  <Bar
                    key={index.index}
                    dataKey={index.index}
                    fill={getChartColors()[i % getChartColors().length]}
                  />
                ))}
              </BarChart>
            ) : chartType === 'area' ? (
              <AreaChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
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
                  <Area
                    key={index.index}
                    type="monotone"
                    dataKey={index.index}
                    stroke={getChartColors()[i % getChartColors().length]}
                    fill={getChartColors()[i % getChartColors().length]}
                    fillOpacity={0.3}
                  />
                ))}
              </AreaChart>
            ) : (
              <ScatterChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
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
                />
                {telegramIndexData.map((index, i) => (
                  <Scatter
                    key={index.index}
                    dataKey={index.index}
                    fill={getChartColors()[i % getChartColors().length]}
                  />
                ))}
              </ScatterChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Correlation Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Correlation Matrix */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Index Correlations</h3>
          <div className="space-y-3">
            {correlationData.map((correlation, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div className="flex items-center space-x-3">
                  <span className="text-white font-medium">{correlation.index1}</span>
                  <span className="text-gray-400">vs</span>
                  <span className="text-white font-medium">{correlation.index2}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-sm font-semibold ${
                    correlation.direction === 'positive' ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {correlation.correlation.toFixed(3)}
                  </span>
                  <div className="w-16 bg-black/20 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        correlation.direction === 'positive' ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      style={{ 
                        width: `${correlation.strength * 100}%`,
                        marginLeft: correlation.direction === 'negative' ? `${100 - correlation.strength * 100}%` : '0'
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Summary */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Performance Summary</h3>
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-2">
                {telegramIndexData.length > 0 ? 
                  (telegramIndexData.reduce((sum, index) => sum + index.changePercent, 0) / telegramIndexData.length).toFixed(2) + '%' : 
                  '0.00%'
                }
              </div>
              <div className="text-sm text-gray-400">Average Change</div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-xl font-bold text-green-500 mb-1">
                  {telegramIndexData.filter(index => index.changePercent > 0).length}
                </div>
                <div className="text-sm text-gray-400">Gaining</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-red-500 mb-1">
                  {telegramIndexData.filter(index => index.changePercent < 0).length}
                </div>
                <div className="text-sm text-gray-400">Declining</div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <h4 className="text-lg font-semibold text-white mb-3">Top Performer</h4>
              {telegramIndexData.length > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-white">
                    {telegramIndexData.reduce((max, index) => 
                      index.changePercent > max.changePercent ? index : max
                    ).index}
                  </span>
                  <span className="text-green-500 font-semibold">
                    {formatChangePercent(telegramIndexData.reduce((max, index) => 
                      index.changePercent > max.changePercent ? index : max
                    ).changePercent)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {telegramIndexData.length === 0 && !telegramLoading && (
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Index Data Available</h3>
          <p className="text-gray-500">Index comparison charts will appear here once data is available.</p>
        </div>
      )}
    </div>
  )
}

export default IndexComparisonCharts
