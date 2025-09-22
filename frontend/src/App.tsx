import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Portfolio from './components/Portfolio'
import AIPredictions from './components/AIPredictions'
import MarketNews from './components/MarketNews'
import TelegramSignals from './components/TelegramSignals'
import TelegramIndex from './components/TelegramIndex'
import SignalManagement from './components/SignalManagement'
import IndexOverview from './components/IndexOverview'
import SignalFiltering from './components/SignalFiltering'
import SignalConfidenceViz from './components/SignalConfidenceViz'
import SignalHistory from './components/SignalHistory'
import IndexComparisonCharts from './components/IndexComparisonCharts'
import TelegramChannelManagement from './components/TelegramChannelManagement'
import SignalPerformanceAnalytics from './components/SignalPerformanceAnalytics'
import EcosystemOverview from './components/EcosystemOverview'
import NotificationSystem from './components/NotificationSystem'
import { useStockStore } from './store/stockStore'
import { useNotifications } from './hooks/useNotifications'

function App() {
  const { fetchMarketData, telegramSignals, telegramIndexData } = useStockStore()
  const { notifications, addNotification, removeNotification, requestNotificationPermission } = useNotifications()

  useEffect(() => {
    fetchMarketData()
    requestNotificationPermission()
  }, [fetchMarketData, requestNotificationPermission])

  // Monitor for new Telegram signals and show notifications
  useEffect(() => {
    if (telegramSignals.length > 0) {
      const latestSignal = telegramSignals[0]
      addNotification({
        type: 'signal',
        title: `${latestSignal.action} Signal - ${latestSignal.symbol}`,
        message: `Price: ₹${latestSignal.price.toFixed(2)} • Confidence: ${latestSignal.confidence}%`,
        action: latestSignal.action,
        symbol: latestSignal.symbol,
        confidence: latestSignal.confidence
      })
    }
  }, [telegramSignals, addNotification])

  return (
    <Router>
      <div className="min-h-screen bg-[#0a0e1a] text-white flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 mobile-main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/predictions" element={<AIPredictions />} />
            <Route path="/news" element={<MarketNews />} />
            <Route path="/telegram-signals" element={<TelegramSignals />} />
            <Route path="/telegram-index" element={<TelegramIndex />} />
            <Route path="/signal-management" element={<SignalManagement />} />
            <Route path="/index-overview" element={<IndexOverview />} />
            <Route path="/signal-filtering" element={<SignalFiltering />} />
            <Route path="/signal-confidence" element={<SignalConfidenceViz />} />
            <Route path="/signal-history" element={<SignalHistory />} />
            <Route path="/index-comparison" element={<IndexComparisonCharts />} />
            <Route path="/channel-management" element={<TelegramChannelManagement />} />
            <Route path="/performance-analytics" element={<SignalPerformanceAnalytics />} />
            <Route path="/ecosystem" element={<EcosystemOverview />} />
          </Routes>
        </main>
        <NotificationSystem 
          notifications={notifications} 
          onRemoveNotification={removeNotification} 
        />
      </div>
    </Router>
  )
}

export default App