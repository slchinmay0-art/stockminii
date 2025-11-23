import { useState, useEffect } from 'react'
import { Newspaper, TrendingUp, Calendar, ExternalLink } from 'lucide-react'
import { useStockStore } from '../store/stockStore'
import StockSearch from './StockSearch'

interface MarketNewsArticle {
  headline: string
  source: string
  category: string
  date: string
  sentiment: 'positive' | 'negative' | 'neutral'
  summary: string
  url?: string
}

const MarketNews = () => {
  const { fetchNews } = useStockStore()
  const [selectedSymbol, setSelectedSymbol] = useState('RELIANCE')

  useEffect(() => {
    fetchNews(selectedSymbol)
  }, [selectedSymbol, fetchNews])

  const heroStory =
    "HCLTech anticipates revenue growth between 2% and 5% for fiscal year 2026, surpassing analyst expectations of 0% to 2%. This optimistic outlook contrasts with cautious projections from larger IT rivals like Infosys and Wipro, highlighting HCLTech's resilience in the face of industry challenges."

  const marketNews: MarketNewsArticle[] = [
    {
      headline: "Indian Corporate Earnings Show Signs of Revival in Fiscal Year 2026",
      source: "Reliance Industries",
      category: "Financial News",
      date: "2025-05-22",
      sentiment: "positive",
      summary: "After a 9% decline in the Nifty 50 index between October and March due to weak earnings, March-quarter results have improved investor sentiment, contributing to a 5.5% rise in FY26. Notably, Reliance Industries and Larsen & Toubro exceeded expectations, signaling sectoral resilience."
    },
    {
      headline: "Market Valuation of Top Firms Increases by ₹3.35 Lakh Crore; Reliance Leads",
      source: "Reliance Industries",
      category: "Market Trends",
      date: "2025-05-18",
      sentiment: "positive",
      summary: "Nine of the top 10 valued firms added ₹3.35 lakh crore in market valuation, led by Reliance Industries. HDFC Bank, TCS, ICICI Bank, and others also saw significant gains, reflecting a positive trend in equities."
    },
    {
      headline: "TCS Partners with Vianai Systems to Develop Generative AI Tools",
      source: "Tata Consultancy Services",
      category: "Business Announcement",
      date: "2025-04-21",
      sentiment: "positive",
      summary: "Tata Consultancy Services (TCS) announced a partnership with Vianai Systems to create generative AI tools aimed at enhancing business decision-making through data. This collaboration strengthens TCS's position in the rapidly growing AI sector."
    }
  ]

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-500/20 text-green-500 border-green-500/30'
      case 'negative': return 'bg-red-500/20 text-red-500 border-red-500/30'
      case 'neutral': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30'
      default: return 'bg-gray-500/20 text-gray-500 border-gray-500/30'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-orange-500 mb-2">Market News</h1>
        <p className="text-gray-400">Stay updated with the latest market insights and company news</p>
      </div>

      {/* Global Stock Search */}
      <div className="mb-6">
        <StockSearch />
      </div>

      {/* Stock Filter */}
      <div className="mb-6">
        <div className="flex space-x-4">
          {['RELIANCE', 'TCS', 'HDFCBANK', 'INFY'].map((symbol) => (
            <button
              key={symbol}
              onClick={() => setSelectedSymbol(symbol)}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                selectedSymbol === symbol
                  ? 'bg-orange-500 text-white'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              {symbol}
            </button>
          ))}
        </div>
      </div>

      {/* Market Analysis Banner */}
      <div className="mb-8 bg-blue-500/10 border border-blue-500/20 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <TrendingUp className="w-6 h-6 text-blue-500 mt-1" />
            <div>
              <p className="text-gray-300 leading-relaxed">
                {heroStory}
              </p>
            </div>
          </div>
      </div>

      {/* News Articles */}
      <div className="space-y-6">
        {marketNews.map((article) => (
          <div key={article.headline} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white mb-2 hover:text-orange-500 transition-colors cursor-pointer">
                  {article.headline}
                </h3>
                <div className="flex items-center space-x-4 text-sm text-gray-400 mb-3">
                  <span className="flex items-center space-x-1">
                    <Newspaper className="w-4 h-4" />
                    <span>{article.source}</span>
                  </span>
                  <span>•</span>
                  <span>{article.category}</span>
                  <span>•</span>
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(article.date)}</span>
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSentimentColor(article.sentiment)}`}>
                  {article.sentiment}
                </span>
                <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>
            <p className="text-gray-300 leading-relaxed">{article.summary}</p>
          </div>
        ))}
      </div>

      {/* Load More */}
      <div className="text-center mt-8">
        <button className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors">
          Load More News
        </button>
      </div>
    </div>
  )
}

export default MarketNews
