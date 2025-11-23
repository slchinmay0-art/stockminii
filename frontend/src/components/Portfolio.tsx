import { useState } from 'react'
import { Plus, Briefcase, DollarSign, TrendingUp, TrendingDown } from 'lucide-react'
import StockSearch from './StockSearch'

const Portfolio = () => {
  const [showAddStock, setShowAddStock] = useState(false)

  const portfolioStats = [
    {
      title: 'Total Investment',
      value: '₹0',
      icon: Briefcase,
      color: 'text-white'
    },
    {
      title: 'Current Value',
      value: '₹0',
      icon: DollarSign,
      color: 'text-white'
    },
    {
      title: 'Total P&L',
      value: '+₹0',
      icon: TrendingUp,
      color: 'text-green-500'
    },
    {
      title: 'Total Return',
      value: '+0.00%',
      icon: TrendingUp,
      color: 'text-green-500'
    }
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-orange-500 mb-2">My Portfolio</h1>
          <p className="text-gray-400">Track your investments and performance</p>
        </div>
      </div>

      {/* Global Stock Search */}
      <div className="mb-6">
        <StockSearch />
      </div>

      <div className="flex items-center justify-end mb-8">
        <button
          onClick={() => setShowAddStock(true)}
          className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Stock</span>
        </button>
      </div>

      {/* Portfolio Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {portfolioStats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <Icon className="w-8 h-8 text-gray-400" />
              </div>
              <div>
                <h3 className="text-sm text-gray-400 mb-1">{stat.title}</h3>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-12 text-center">
        <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-6" />
        <h3 className="text-xl font-semibold text-white mb-2">No Holdings Yet</h3>
        <p className="text-gray-400 mb-6">Add your first stock to start tracking your portfolio</p>
        <button
          onClick={() => setShowAddStock(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
        >
          Add Your First Stock
        </button>
      </div>

      {/* Add Stock Modal */}
      {showAddStock && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#0a0e1a] border border-white/10 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold text-white mb-4">Add Stock to Portfolio</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Stock Symbol</label>
                <input
                  type="text"
                  placeholder="e.g., RELIANCE"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Quantity</label>
                <input
                  type="number"
                  placeholder="Number of shares"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Average Price</label>
                <input
                  type="number"
                  placeholder="₹ per share"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
            <div className="flex space-x-4 mt-6">
              <button
                onClick={() => setShowAddStock(false)}
                className="flex-1 px-4 py-3 border border-white/10 text-white rounded-lg hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowAddStock(false)}
                className="flex-1 px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
              >
                Add Stock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Portfolio
