import { useEffect, useRef, useState } from 'react'
import { createChart, ColorType, ISeriesApi } from 'lightweight-charts'
import { useStockStore } from '../store/stockStore'
import { TrendingUp, TrendingDown, Target, Shield, MessageSquare, Activity } from 'lucide-react'
import StockSearch from './StockSearch'

const Dashboard = () => {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const {
    selectedStock,
    candlestickData,
    fetchStockQuote,
    fetchHistoricalData,
    telegramSignals,
    telegramIndexData,
    fetchTelegramSignals,
    fetchTelegramIndexData
  } = useStockStore()
  const [ws, setWs] = useState<WebSocket | null>(null)

  useEffect(() => {
    // Initialize chart
    if (chartContainerRef.current) {
      const chart = createChart(chartContainerRef.current, {
        layout: {
          background: { type: ColorType.Solid, color: '#0a0e1a' },
          textColor: '#e2e8f0'
        },
        grid: {
          vertLines: { color: '#1e293b' },
          horzLines: { color: '#1e293b' }
        },
        width: chartContainerRef.current.clientWidth,
        height: 400,
        rightPriceScale: { borderColor: '#334155' },
        timeScale: { borderColor: '#334155' }
      })

      const series = chart.addCandlestickSeries({
        upColor: '#16a34a',
        downColor: '#dc2626',
        borderVisible: false,
        wickUpColor: '#16a34a',
        wickDownColor: '#dc2626'
      })

      seriesRef.current = series

      const handleResize = () => {
        chart.applyOptions({ width: chartContainerRef.current!.clientWidth })
      }

      window.addEventListener('resize', handleResize)

      return () => {
        window.removeEventListener('resize', handleResize)
        chart.remove()
      }
    }
  }, [])

  useEffect(() => {
    // Load RELIANCE data by default
    fetchStockQuote('RELIANCE')
    fetchHistoricalData('RELIANCE')
    // Fetch Telegram data
    fetchTelegramSignals()
    fetchTelegramIndexData()
  }, [fetchStockQuote, fetchHistoricalData, fetchTelegramSignals, fetchTelegramIndexData])

  useEffect(() => {
    // Update chart data
    if (seriesRef.current && candlestickData.length > 0) {
      const data = candlestickData.map(candle => ({
        time: candle.time as any,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close
      }))
      seriesRef.current.setData(data)
    }
  }, [candlestickData])

  useEffect(() => {
    // WebSocket connection for live data
    const ws = new WebSocket('ws://localhost:5002/ws/live')
    setWs(ws)

    ws.onopen = () => {
      if (selectedStock) {
        ws.send(JSON.stringify({ type: 'subscribe', symbol: selectedStock.symbol }))
      }
    }

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'tick' && selectedStock && data.symbol === selectedStock.symbol) {
        // Update live price locally for immediate feedback
        // Note: In a real app, we might want to throttle this or update the store
        const price = parseFloat(data.price)

        // Update chart
        if (seriesRef.current) {
          const lastCandle = candlestickData[candlestickData.length - 1]
          if (lastCandle) {
            const updatedCandle = {
              ...lastCandle,
              close: price,
              high: Math.max(lastCandle.high, price),
              low: Math.min(lastCandle.low, price),
              time: lastCandle.time as any // Cast for lightweight-charts
            }
            seriesRef.current.update(updatedCandle)
          }
        }
      }
    }

    return () => {
      ws.close()
    }
  }, [selectedStock, candlestickData]) // Re-subscribe when stock changes

  // Get latest prediction or signal
  const latestSignal = telegramSignals.find(s => s.symbol === selectedStock?.symbol)
  const signalAction = latestSignal?.action || 'HOLD'
  const signalColor = signalAction === 'BUY' ? 'green' : signalAction === 'SELL' ? 'red' : 'yellow'

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Real-time market analysis and trading insights</p>
      </div>

      {/* Global Stock Search */}
      <div className="mb-6">
        <StockSearch />
      </div>

      {/* Key Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Pattern</span>
            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-500 text-xs rounded-full">Reversal</span>
          </div>
          <h3 className="text-lg font-semibold text-white">Bullish Engulfing</h3>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">RSI</span>
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          </div>
          <h3 className="text-lg font-semibold text-white">69.8</h3>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">MACD</span>
          </div>
          <h3 className="text-lg font-semibold text-white">Bullish Crossover</h3>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Signal Strength</span>
            <div className={`w-3 h-3 bg-${signalColor}-500 rounded-full`}></div>
          </div>
          <h3 className="text-lg font-semibold text-white">{latestSignal ? latestSignal.confidence : 50}/100</h3>
        </div>
      </div>

      {/* Telegram Signals Overview */}
      {telegramSignals.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <MessageSquare className="w-6 h-6 text-orange-500" />
            <h2 className="text-xl font-semibold text-white">Latest Telegram Signals</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {telegramSignals.slice(0, 3).map((signal) => (
              <div
                key={signal.id}
                className={`bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 ${signal.action === 'BUY' ? 'border-green-500/30' :
                  signal.action === 'SELL' ? 'border-red-500/30' : 'border-yellow-500/30'
                  }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {signal.action === 'BUY' ? (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    ) : signal.action === 'SELL' ? (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    ) : (
                      <Activity className="w-4 h-4 text-yellow-500" />
                    )}
                    <span className="font-semibold text-white">{signal.symbol}</span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${signal.action === 'BUY' ? 'bg-green-500/20 text-green-500' :
                    signal.action === 'SELL' ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'
                    }`}>
                    {signal.action}
                  </span>
                </div>
                <div className="text-sm text-gray-400">
                  ₹{signal.price.toFixed(2)} • {signal.confidence}% confidence
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {new Date(signal.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Telegram Index Overview */}
      {telegramIndexData.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <Activity className="w-6 h-6 text-orange-500" />
            <h2 className="text-xl font-semibold text-white">Market Indices</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {telegramIndexData.slice(0, 2).map((index) => (
              <div
                key={index.index}
                className={`bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 ${index.changePercent > 0 ? 'border-green-500/30' :
                  index.changePercent < 0 ? 'border-red-500/30' : 'border-gray-500/30'
                  }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-white">{index.index}</span>
                  {index.changePercent > 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  ) : index.changePercent < 0 ? (
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  ) : (
                    <Activity className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                <div className="text-lg font-bold text-white">
                  ₹{index.value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <div className={`text-sm ${index.changePercent > 0 ? 'text-green-500' :
                  index.changePercent < 0 ? 'text-red-500' : 'text-gray-500'
                  }`}>
                  {index.changePercent > 0 ? '+' : ''}{index.changePercent.toFixed(2)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}

        {/* Trading Levels & Signal */}
        <div className="space-y-6">
          {/* Trading Levels */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Trading Levels</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Support</span>
                <span className="text-green-500 font-semibold">₹{(selectedStock?.price || 0) * 0.95}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Resistance</span>
                <span className="text-red-500 font-semibold">₹{(selectedStock?.price || 0) * 1.05}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Trend</span>
                <span className="text-orange-500 font-semibold">{signalAction === 'BUY' ? 'Uptrend' : 'Downtrend'}</span>
              </div>
            </div>
          </div>

          {/* Trading Signal */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Trading Signal</h3>
            <button className={`w-full bg-${signalColor}-500 hover:bg-${signalColor}-600 text-black font-bold py-3 px-6 rounded-lg transition-colors mb-3`}>
              {signalAction}
            </button>
            <p className="text-sm text-gray-400 text-center">
              Based on {latestSignal ? 'Telegram Signal' : 'Technical Analysis'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
