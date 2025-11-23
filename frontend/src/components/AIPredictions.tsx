import { useState, useEffect } from 'react'
import { Clock, Brain, BarChart3, CheckSquare, Target, Lightbulb, TrendingUp, TrendingDown } from 'lucide-react'
import { useStockStore } from '../store/stockStore'
import StockSearch from './StockSearch'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002'

const AIPredictions = () => {
  const { predictions, fetchPredictions } = useStockStore()
  const [selectedTimeframe, setSelectedTimeframe] = useState('1d')
  const [searchSymbol, setSearchSymbol] = useState('RELIANCE')
  const [loading, setLoading] = useState(false)
  const [predictionData, setPredictionData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchPredictions(searchSymbol, selectedTimeframe)
  }, [searchSymbol, selectedTimeframe])

  useEffect(() => {
    if (predictions && predictions.length > 0) {
      setPredictionData(predictions[0])
    }
  }, [predictions])

  const handleAnalyze = async () => {
    if (!searchSymbol.trim()) return

    setLoading(true)
    setError(null)
    try {
      await fetchPredictions(searchSymbol.trim().toUpperCase(), selectedTimeframe)
    } catch (err) {
      setError('Failed to fetch prediction. Please try again.')
      console.error('Error fetching prediction:', err)
    } finally {
      setLoading(false)
    }
  }

  // Generate prediction cards from actual data or fallback to demo
  const getPredictionCards = () => {
    if (predictionData) {
      const signal = predictionData.signal?.toUpperCase() || 'HOLD'
      const sentiment = signal === 'BUY' ? 'bullish' : signal === 'SELL' ? 'bearish' : 'neutral'

      return [{
        symbol: predictionData.symbol || searchSymbol,
        timeframe: selectedTimeframe === '1d' ? '1 day' : selectedTimeframe === '1w' ? '1 week' : selectedTimeframe === '1m' ? '1 month' : '3 months',
        sentiment,
        targetPrice: predictionData.predicted_price ? `₹${predictionData.predicted_price.toFixed(2)}` : 'N/A',
        confidence: predictionData.confidence ? `${Math.round(predictionData.confidence * 100)}%` : '65%',
        signal,
        description: predictionData.explanation || 'AI-powered prediction based on technical analysis and market indicators.'
      }]
    }

    // Fallback demo cards
    return [
      {
        symbol: 'RELIANCE',
        timeframe: '1 day',
        sentiment: 'neutral',
        targetPrice: 'N/A',
        confidence: '65%',
        signal: 'HOLD',
        description: 'The stock shows mixed technical indicators with a neutral to slightly bullish market sentiment.'
      }
    ]
  }

  const predictionCards = getPredictionCards()

  const candlestickPatterns = [
    {
      name: 'Doji',
      description: 'Indecision in the market',
      sentiment: 'neutral',
      color: 'yellow'
    },
    {
      name: 'Hammer',
      description: 'Potential reversal signal',
      sentiment: 'bullish',
      color: 'green'
    },
    {
      name: 'Shooting Star',
      description: 'Potential top formation',
      sentiment: 'bearish',
      color: 'red'
    },
    {
      name: 'Engulfing',
      description: 'Strong reversal pattern',
      sentiment: 'both',
      color: 'yellow'
    }
  ]

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return 'bg-green-500/20 text-green-500 border-green-500/30'
      case 'bearish': return 'bg-red-500/20 text-red-500 border-red-500/30'
      case 'neutral': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30'
      default: return 'bg-gray-500/20 text-gray-500 border-gray-500/30'
    }
  }

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'BUY': return 'bg-green-500 hover:bg-green-600'
      case 'SELL': return 'bg-red-500 hover:bg-red-600'
      case 'HOLD': return 'bg-yellow-500 hover:bg-yellow-600'
      default: return 'bg-gray-500 hover:bg-gray-600'
    }
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-orange-500 mb-2">AI Stock Predictions</h1>
        <p className="text-gray-400">Advanced AI-powered market analysis and predictions</p>
      </div>

      {/* Global Stock Search */}
      <div className="mb-6">
        <StockSearch />
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Predictions */}
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {predictionCards.map((card, index) => (
              <div key={index} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSentimentColor(card.sentiment)}`}>
                      {card.sentiment}
                    </span>
                    {card.sentiment === 'bullish' && <TrendingUp className="w-4 h-4 text-green-500" />}
                  </div>
                  <div className="flex items-center space-x-1 text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">{card.timeframe}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <h3 className="text-xl font-bold text-white mb-2">{card.symbol}</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-400">Target Price</p>
                      <p className="text-lg font-semibold text-white">{card.targetPrice}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Confidence</p>
                      <p className="text-lg font-semibold text-white">{card.confidence}</p>
                    </div>
                  </div>
                </div>

                <button className={`w-full py-2 px-4 rounded-lg font-semibold text-white transition-colors mb-3 ${getSignalColor(card.signal)}`}>
                  {card.signal}
                </button>

                <p className="text-sm text-gray-400 leading-relaxed">{card.description}</p>
              </div>
            ))}
          </div>

          {/* Candlestick Pattern Analysis */}
          <div className="mt-8 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
            <div className="flex items-center space-x-2 mb-6">
              <BarChart3 className="w-5 h-5 text-orange-500" />
              <h3 className="text-xl font-semibold text-white">Candlestick Pattern Analysis</h3>
            </div>

            <div className="mb-6">
              <div className="flex space-x-4">
                <input
                  type="text"
                  placeholder="Enter stock symbol (e.g., RELIANCE)"
                  value={searchSymbol}
                  onChange={(e) => setSearchSymbol(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                  className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                />
                <select
                  value={selectedTimeframe}
                  onChange={(e) => setSelectedTimeframe(e.target.value)}
                  className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="1d">1 Day</option>
                  <option value="1w">1 Week</option>
                  <option value="1m">1 Month</option>
                  <option value="3m">3 Months</option>
                </select>
                <button
                  onClick={handleAnalyze}
                  disabled={loading || !searchSymbol.trim()}
                  className="px-6 py-3 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
                >
                  {loading ? 'Analyzing...' : 'Analyze'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {candlestickPatterns.map((pattern, index) => (
                <div key={index} className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-white">{pattern.name}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${pattern.color === 'green' ? 'bg-green-500/20 text-green-500' :
                      pattern.color === 'red' ? 'bg-red-500/20 text-red-500' :
                        'bg-yellow-500/20 text-yellow-500'
                      }`}>
                      {pattern.sentiment}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400">{pattern.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Assistant */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-6">
            <Brain className="w-5 h-5 text-orange-500" />
            <h3 className="text-xl font-semibold text-white">Pro Options Trading AI</h3>
          </div>

          <p className="text-gray-400 mb-6">Hello! I'm your Advanced AI Options Trading Analyst with expertise in:</p>

          <div className="space-y-4 mb-6">
            <div className="flex items-start space-x-3">
              <BarChart3 className="w-5 h-5 text-orange-500 mt-1" />
              <div>
                <h4 className="font-semibold text-white">Technical Analysis</h4>
                <p className="text-sm text-gray-400">Candlestick patterns, RSI, MACD, support/resistance</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CheckSquare className="w-5 h-5 text-orange-500 mt-1" />
              <div>
                <h4 className="font-semibold text-white">Options Strategies</h4>
                <p className="text-sm text-gray-400">Covered calls, protective puts, straddles, strangles</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Target className="w-5 h-5 text-orange-500 mt-1" />
              <div>
                <h4 className="font-semibold text-white">Market Timing</h4>
                <p className="text-sm text-gray-400">Entry/exit points, volatility analysis</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Lightbulb className="w-5 h-5 text-orange-500 mt-1" />
              <div>
                <h4 className="font-semibold text-white">Risk Management</h4>
                <p className="text-sm text-gray-400">Position sizing, stop-loss strategies</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <h4 className="font-semibold text-white">Ask me about:</h4>
            <ul className="text-sm text-gray-400 space-y-2">
              <li>• When to go bullish or bearish on specific stocks</li>
              <li>• Candlestick pattern analysis and trading signals</li>
              <li>• Options chain analysis and strategy recommendations</li>
              <li>• Support/resistance levels and breakout predictions</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-white">Example Questions:</h4>
            <div className="space-y-2">
              <button className="w-full text-left p-3 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/10 transition-colors">
                Analyze RELIANCE for options trading
              </button>
              <button className="w-full text-left p-3 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/10 transition-colors">
                Show me bullish patterns in BANKNIFTY
              </button>
              <button className="w-full text-left p-3 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/10 transition-colors">
                What's the best options strategy for high volatility?
              </button>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="Ask: 'Analyze NIFTY for options', 'Show RELIA'"
                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
              />
              <button className="px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors">
                <Brain className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center space-x-2 mt-3">
              <Lightbulb className="w-4 h-4 text-orange-500" />
              <p className="text-xs text-gray-400">
                Pro tip: Ask about specific stocks, candlestick patterns, or options strategies for detailed analysis
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AIPredictions
