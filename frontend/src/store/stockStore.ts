import { create } from 'zustand'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002'

interface Stock {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  high: number
  low: number
  open: number
  previousClose: number
}

interface MarketData {
  nifty50: { value: number; change: number; changePercent: number }
  sensex: { value: number; change: number; changePercent: number }
}

interface CandlestickData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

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

interface TelegramIndexData {
  index: string
  value: number
  change: number
  changePercent: number
  timestamp: number
  source: string
}

export const useStockStore = create<{
  stocks: Stock[]
  marketData: MarketData
  selectedStock: Stock | null
  candlestickData: CandlestickData[]
  news: any[]
  predictions: any[]
  loading: boolean
  // Telegram data
  telegramSignals: TelegramSignal[]
  telegramIndexData: TelegramIndexData[]
  telegramLoading: boolean
  fetchStocks: () => Promise<void>
  fetchStockQuote: (symbol: string) => Promise<void>
  fetchHistoricalData: (symbol: string) => Promise<void>
  fetchNews: (symbol: string) => Promise<void>
  fetchPredictions: (symbol?: string, timeframe?: string) => Promise<any>
  fetchMarketData: () => Promise<void>
  setSelectedStock: (stock: Stock | null) => void
  // Telegram methods
  fetchTelegramSignals: () => Promise<void>
  fetchTelegramIndexData: () => Promise<void>
  sendTelegramSignal: (signal: { chatId: string; message: string; symbol?: string; action?: string; price?: number }) => Promise<void>
}>((set, get) => ({
  stocks: [],
  marketData: { nifty50: { value: 0, change: 0, changePercent: 0 }, sensex: { value: 0, change: 0, changePercent: 0 } },
  selectedStock: null,
  candlestickData: [],
  news: [],
  predictions: [],
  loading: false,
  // Telegram data
  telegramSignals: [],
  telegramIndexData: [],
  telegramLoading: false,

  fetchStocks: async () => {
    try {
      const response = await axios.get(`${API_URL}/api/stocks`)
      set({ stocks: response.data.data || [] })
    } catch (error) {
      console.error('Error fetching stocks:', error)
    }
  },

  fetchStockQuote: async (symbol: string) => {
    try {
      const response = await axios.get(`${API_URL}/api/quote?symbol=${symbol}`)
      const data = response.data.data
      const stock: Stock = {
        symbol,
        name: symbol,
        price: data.c || 0,
        change: data.d || 0,
        changePercent: data.dp || 0,
        high: data.h || 0,
        low: data.l || 0,
        open: data.o || 0,
        previousClose: data.pc || 0
      }
      set({ selectedStock: stock })
    } catch (error) {
      console.error('Error fetching stock quote:', error)
    }
  },

  fetchHistoricalData: async (symbol: string) => {
    try {
      const response = await axios.get(`${API_URL}/api/historical?symbol=${symbol}&interval=D`)
      const data = response.data.data || []
      const candlestickData = data.map((item: any) => ({
        time: item.t * 1000,
        open: item.o,
        high: item.h,
        low: item.l,
        close: item.c,
        volume: item.v
      }))
      set({ candlestickData })
    } catch (error) {
      console.error('Error fetching historical data:', error)
    }
  },

  fetchNews: async (symbol: string) => {
    try {
      const response = await axios.get(`${API_URL}/api/news?symbol=${symbol}`)
      set({ news: response.data.data || [] })
    } catch (error) {
      console.error('Error fetching news:', error)
    }
  },

  fetchPredictions: async (symbol: string = 'RELIANCE', timeframe: string = '1d') => {
    try {
      const response = await axios.post(`${API_URL}/api/predict`, {
        symbol: symbol.toUpperCase(),
        timeframe
      })
      set({ predictions: [response.data] })
      return response.data
    } catch (error) {
      console.error('Error fetching predictions:', error)
      throw error
    }
  },

  fetchMarketData: async () => {
    set({ loading: true })
    try {
      await Promise.all([
        get().fetchStocks(),
        get().fetchPredictions()
      ])

      // Mock market data for NIFTY and SENSEX
      set({
        marketData: {
          nifty50: { value: 19500, change: 234, changePercent: 1.2 },
          sensex: { value: 65200, change: 521, changePercent: 0.8 }
        }
      })
    } catch (error) {
      console.error('Error fetching market data:', error)
    } finally {
      set({ loading: false })
    }
  },

  setSelectedStock: (stock) => set({ selectedStock: stock }),

  // Telegram methods
  fetchTelegramSignals: async () => {
    set({ telegramLoading: true })
    try {
      const response = await axios.get(`${API_URL}/api/telegram/signals`)
      set({ telegramSignals: response.data.data || [] })
    } catch (error) {
      console.error('Error fetching Telegram signals:', error)
    } finally {
      set({ telegramLoading: false })
    }
  },

  fetchTelegramIndexData: async () => {
    set({ telegramLoading: true })
    try {
      const response = await axios.get(`${API_URL}/api/telegram/index`)
      set({ telegramIndexData: response.data.data || [] })
    } catch (error) {
      console.error('Error fetching Telegram index data:', error)
    } finally {
      set({ telegramLoading: false })
    }
  },

  sendTelegramSignal: async (signal) => {
    try {
      const response = await axios.post(`${API_URL}/api/telegram/send-signal`, signal)
      return response.data
    } catch (error) {
      console.error('Error sending Telegram signal:', error)
      throw error
    }
  }
}))
