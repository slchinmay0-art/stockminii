import { useState, useEffect } from 'react'
import { Plus, Settings, Users, MessageSquare, Activity, Trash2, Edit, Check, X } from 'lucide-react'
import { useStockStore } from '../store/stockStore'

interface TelegramChannel {
  id: string
  name: string
  username: string
  chatId: string
  type: 'channel' | 'group' | 'private'
  status: 'active' | 'inactive' | 'error'
  memberCount?: number
  description?: string
  lastActivity?: number
  signalCount: number
  successRate: number
}

const TelegramChannelManagement = () => {
  const { sendTelegramSignal } = useStockStore()
  const [channels, setChannels] = useState<TelegramChannel[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingChannel, setEditingChannel] = useState<TelegramChannel | null>(null)
  const [newChannel, setNewChannel] = useState({
    name: '',
    username: '',
    chatId: '',
    type: 'channel' as 'channel' | 'group' | 'private',
    description: ''
  })

  useEffect(() => {
    loadChannels()
  }, [])

  const loadChannels = () => {
    // Mock data - in real app, this would fetch from API
    const mockChannels: TelegramChannel[] = [
      {
        id: '1',
        name: 'Stock Signals Pro',
        username: '@stocksignalspro',
        chatId: '-1001234567890',
        type: 'channel',
        status: 'active',
        memberCount: 1250,
        description: 'Professional stock trading signals',
        lastActivity: Date.now() - 3600000,
        signalCount: 45,
        successRate: 78.5
      },
      {
        id: '2',
        name: 'Market Analysis Group',
        username: '@marketanalysis',
        chatId: '-1001234567891',
        type: 'group',
        status: 'active',
        memberCount: 89,
        description: 'Daily market analysis and discussions',
        lastActivity: Date.now() - 7200000,
        signalCount: 23,
        successRate: 65.2
      },
      {
        id: '3',
        name: 'Index Updates',
        username: '@indexupdates',
        chatId: '-1001234567892',
        type: 'channel',
        status: 'inactive',
        memberCount: 456,
        description: 'Real-time index updates',
        lastActivity: Date.now() - 86400000,
        signalCount: 12,
        successRate: 82.1
      }
    ]
    
    setChannels(mockChannels)
  }

  const addChannel = () => {
    if (!newChannel.name || !newChannel.chatId) return

    const channel: TelegramChannel = {
      id: Date.now().toString(),
      name: newChannel.name,
      username: newChannel.username,
      chatId: newChannel.chatId,
      type: newChannel.type,
      status: 'active',
      description: newChannel.description,
      lastActivity: Date.now(),
      signalCount: 0,
      successRate: 0
    }

    setChannels(prev => [...prev, channel])
    setNewChannel({ name: '', username: '', chatId: '', type: 'channel', description: '' })
    setShowAddModal(false)
  }

  const updateChannel = (updatedChannel: TelegramChannel) => {
    setChannels(prev => prev.map(channel => 
      channel.id === updatedChannel.id ? updatedChannel : channel
    ))
    setEditingChannel(null)
  }

  const deleteChannel = (channelId: string) => {
    setChannels(prev => prev.filter(channel => channel.id !== channelId))
  }

  const testChannel = async (channel: TelegramChannel) => {
    try {
      await sendTelegramSignal({
        chatId: channel.chatId,
        message: 'Test message from Stock Predict Bot',
        symbol: 'TEST',
        action: 'BUY',
        price: 100
      })
      
      // Update last activity
      setChannels(prev => prev.map(c => 
        c.id === channel.id ? { ...c, lastActivity: Date.now() } : c
      ))
    } catch (error) {
      console.error('Test failed:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-500 bg-green-500/20 border-green-500/30'
      case 'inactive':
        return 'text-yellow-500 bg-yellow-500/20 border-yellow-500/30'
      case 'error':
        return 'text-red-500 bg-red-500/20 border-red-500/30'
      default:
        return 'text-gray-500 bg-gray-500/20 border-gray-500/30'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'channel':
        return <MessageSquare className="w-4 h-4" />
      case 'group':
        return <Users className="w-4 h-4" />
      default:
        return <Activity className="w-4 h-4" />
    }
  }

  const formatLastActivity = (timestamp: number) => {
    const now = Date.now()
    const diff = now - timestamp
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    return 'Just now'
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Telegram Channel Management</h1>
            <p className="text-gray-400">Manage your Telegram channels and groups</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Channel</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Total Channels</span>
            <MessageSquare className="w-5 h-5 text-orange-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{channels.length}</h3>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Active Channels</span>
            <Activity className="w-5 h-5 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-green-500">
            {channels.filter(c => c.status === 'active').length}
          </h3>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Total Members</span>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">
            {channels.reduce((sum, c) => sum + (c.memberCount || 0), 0).toLocaleString()}
          </h3>
        </div>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Avg Success Rate</span>
            <Settings className="w-5 h-5 text-purple-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">
            {channels.length > 0 ? 
              (channels.reduce((sum, c) => sum + c.successRate, 0) / channels.length).toFixed(1) + '%' : 
              '0%'
            }
          </h3>
        </div>
      </div>

      {/* Channels List */}
      <div className="space-y-4">
        {channels.map((channel) => (
          <div
            key={channel.id}
            className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  {getTypeIcon(channel.type)}
                  <div>
                    <h3 className="text-lg font-semibold text-white">{channel.name}</h3>
                    <p className="text-sm text-gray-400">{channel.username}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-gray-400">
                  <span>Chat ID: {channel.chatId}</span>
                  {channel.memberCount && (
                    <span>{channel.memberCount.toLocaleString()} members</span>
                  )}
                  <span>Last activity: {formatLastActivity(channel.lastActivity || 0)}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(channel.status)}`}>
                      {channel.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-400">
                    {channel.signalCount} signals • {channel.successRate.toFixed(1)}% success
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => testChannel(channel)}
                    className="p-2 text-blue-500 hover:bg-blue-500/20 rounded-lg transition-colors"
                    title="Test Channel"
                  >
                    <Activity className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditingChannel(channel)}
                    className="p-2 text-yellow-500 hover:bg-yellow-500/20 rounded-lg transition-colors"
                    title="Edit Channel"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteChannel(channel.id)}
                    className="p-2 text-red-500 hover:bg-red-500/20 rounded-lg transition-colors"
                    title="Delete Channel"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {channel.description && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-sm text-gray-300">{channel.description}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Channel Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold text-white mb-4">Add New Channel</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Channel Name</label>
                <input
                  type="text"
                  value={newChannel.name}
                  onChange={(e) => setNewChannel({ ...newChannel, name: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                  placeholder="Enter channel name"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Username</label>
                <input
                  type="text"
                  value={newChannel.username}
                  onChange={(e) => setNewChannel({ ...newChannel, username: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                  placeholder="@channel_username"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Chat ID</label>
                <input
                  type="text"
                  value={newChannel.chatId}
                  onChange={(e) => setNewChannel({ ...newChannel, chatId: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                  placeholder="-1001234567890"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Type</label>
                <select
                  value={newChannel.type}
                  onChange={(e) => setNewChannel({ ...newChannel, type: e.target.value as any })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="channel">Channel</option>
                  <option value="group">Group</option>
                  <option value="private">Private</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Description</label>
                <textarea
                  value={newChannel.description}
                  onChange={(e) => setNewChannel({ ...newChannel, description: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 resize-none"
                  rows={3}
                  placeholder="Channel description"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addChannel}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
              >
                Add Channel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Channel Modal */}
      {editingChannel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold text-white mb-4">Edit Channel</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Channel Name</label>
                <input
                  type="text"
                  value={editingChannel.name}
                  onChange={(e) => setEditingChannel({ ...editingChannel, name: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Status</label>
                <select
                  value={editingChannel.status}
                  onChange={(e) => setEditingChannel({ ...editingChannel, status: e.target.value as any })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="error">Error</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingChannel(null)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => updateChannel(editingChannel)}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {channels.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Channels Added</h3>
          <p className="text-gray-500">Add your first Telegram channel to start managing signals.</p>
        </div>
      )}
    </div>
  )
}

export default TelegramChannelManagement
