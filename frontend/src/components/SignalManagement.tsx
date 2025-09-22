import { useState, useEffect } from 'react'
import { Send, MessageSquare, Target, DollarSign, Hash, AlertCircle, CheckCircle } from 'lucide-react'
import { useStockStore } from '../store/stockStore'

const SignalManagement = () => {
  const { sendTelegramSignal, stocks, fetchStocks } = useStockStore()
  const [formData, setFormData] = useState({
    chatId: '',
    message: '',
    symbol: '',
    action: 'BUY',
    price: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchStocks()
  }, [fetchStocks])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      const signalData = {
        chatId: formData.chatId,
        message: formData.message,
        symbol: formData.symbol || undefined,
        action: formData.action || undefined,
        price: formData.price ? parseFloat(formData.price) : undefined
      }

      await sendTelegramSignal(signalData)
      setSuccess(true)
      
      // Reset form
      setFormData({
        chatId: '',
        message: '',
        symbol: '',
        action: 'BUY',
        price: ''
      })
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send signal')
    } finally {
      setLoading(false)
    }
  }

  const previewMessage = () => {
    const actionEmoji = formData.action === 'BUY' ? '🟢' : formData.action === 'SELL' ? '🔴' : '🟡'
    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    
    return `
${actionEmoji} <b>${formData.action} SIGNAL</b>
${formData.symbol ? `📊 Symbol: <code>${formData.symbol}</code>` : ''}
${formData.price ? `💰 Price: ₹${formData.price}` : ''}
📝 Message: ${formData.message}
🕐 Time: ${timestamp}

⚠️ <i>Not financial advice. Do your own research before trading.</i>
    `.trim()
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Signal Management</h1>
        <p className="text-gray-400">Send trading signals to Telegram channels</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Signal Form */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-6">
            <Send className="w-6 h-6 text-orange-500" />
            <h2 className="text-xl font-semibold text-white">Send Signal</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Chat ID */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Hash className="w-4 h-4 inline mr-2" />
                Chat ID / Channel ID
              </label>
              <input
                type="text"
                name="chatId"
                value={formData.chatId}
                onChange={handleInputChange}
                placeholder="e.g., @channel_username or -1001234567890"
                required
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
              />
            </div>

            {/* Symbol */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Target className="w-4 h-4 inline mr-2" />
                Stock Symbol
              </label>
              <select
                name="symbol"
                value={formData.symbol}
                onChange={handleInputChange}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
              >
                <option value="">Select a stock...</option>
                {stocks.map((stock) => (
                  <option key={stock.symbol} value={stock.symbol}>
                    {stock.symbol} - {stock.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Action and Price */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Action</label>
                <select
                  name="action"
                  value={formData.action}
                  onChange={handleInputChange}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                  <option value="HOLD">HOLD</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <DollarSign className="w-4 h-4 inline mr-2" />
                  Price (₹)
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="2500.50"
                  step="0.01"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <MessageSquare className="w-4 h-4 inline mr-2" />
                Message
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Enter your trading signal message..."
                required
                rows={4}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 resize-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Signal</span>
                </>
              )}
            </button>

            {/* Success/Error Messages */}
            {success && (
              <div className="flex items-center space-x-2 text-green-500 bg-green-500/20 border border-green-500/30 rounded-lg p-3">
                <CheckCircle className="w-5 h-5" />
                <span>Signal sent successfully!</span>
              </div>
            )}

            {error && (
              <div className="flex items-center space-x-2 text-red-500 bg-red-500/20 border border-red-500/30 rounded-lg p-3">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}
          </form>
        </div>

        {/* Message Preview */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-6">
            <MessageSquare className="w-6 h-6 text-orange-500" />
            <h2 className="text-xl font-semibold text-white">Message Preview</h2>
          </div>

          <div className="bg-black/20 border border-white/10 rounded-lg p-4">
            <div className="text-sm text-gray-300 whitespace-pre-wrap font-mono">
              {previewMessage()}
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-6 space-y-3">
            <h3 className="text-lg font-semibold text-white">Instructions:</h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li>• Use @channel_username for public channels</li>
              <li>• Use -1001234567890 format for private channels</li>
              <li>• Ensure the bot is added to the target channel</li>
              <li>• Bot must have permission to send messages</li>
              <li>• Always include proper disclaimers</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Recent Signals */}
      <div className="mt-8 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Signals</h2>
        <div className="text-center py-8 text-gray-400">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No recent signals to display</p>
          <p className="text-sm">Signals sent through this interface will appear here</p>
        </div>
      </div>
    </div>
  )
}

export default SignalManagement
