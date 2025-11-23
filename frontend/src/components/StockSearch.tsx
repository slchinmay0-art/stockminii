import { useState, useEffect, useRef } from 'react'
import { Search, X, TrendingUp, TrendingDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStockStore } from '../store/stockStore'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002'

interface Stock {
  symbol: string
  name: string
  exchange?: string
}

const StockSearch = () => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Stock[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { fetchStockQuote, setSelectedStock } = useStockStore()

  const [allStocks, setAllStocks] = useState<Stock[]>([])

  // Search stocks when query changes
  useEffect(() => {
    const searchStocks = async () => {
      if (query.trim().length === 0) {
        setResults([])
        setIsOpen(false)
        return
      }

      setLoading(true)
      try {
        const response = await axios.get(`${API_URL}/api/stocks`, {
          params: { q: query }
        })
        if (response.data.data) {
          setResults(response.data.data)
          setIsOpen(true)
        }
      } catch (error) {
        console.error('Error searching stocks:', error)
      } finally {
        setLoading(false)
      }
    }

    const timeoutId = setTimeout(searchStocks, 300) // Debounce
    return () => clearTimeout(timeoutId)
  }, [query])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectStock = async (stock: Stock) => {
    setQuery(stock.symbol)
    setIsOpen(false)

    // Fetch stock data
    await fetchStockQuote(stock.symbol)

    // Navigate to dashboard with selected stock
    navigate('/')

    // Set selected stock in store
    setSelectedStock({
      symbol: stock.symbol,
      name: stock.name,
      price: 0,
      change: 0,
      changePercent: 0,
      high: 0,
      low: 0,
      open: 0,
      previousClose: 0
    })
  }

  const handleClear = () => {
    setQuery('')
    setResults([])
    setIsOpen(false)
  }

  return (
    <div ref={searchRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length > 0 && setIsOpen(true)}
          placeholder="Search Indian Stocks (e.g., RELIANCE, TCS, INFY)"
          className="w-full pl-10 pr-10 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 transition-colors"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Dropdown Results */}
      {isOpen && (query.length > 0) && (
        <div className="absolute z-50 w-full mt-2 bg-[#0a0e1a] border border-white/10 rounded-lg shadow-xl max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-gray-400">Searching...</div>
          ) : results.length > 0 ? (
            <div className="py-2">
              {results.map((stock, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectStock(stock)}
                  className="w-full px-4 py-3 text-left hover:bg-white/5 transition-colors flex items-center justify-between group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-white group-hover:text-orange-500 transition-colors truncate">
                      {stock.symbol}
                    </div>
                    <div className="text-sm text-gray-400 truncate">{stock.name}</div>
                    {stock.exchange && (
                      <div className="text-xs text-gray-500 mt-1">{stock.exchange}</div>
                    )}
                  </div>
                  <TrendingUp className="w-4 h-4 text-gray-400 group-hover:text-orange-500 transition-colors ml-2 flex-shrink-0" />
                </button>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-gray-400">
              No stocks found for "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default StockSearch

