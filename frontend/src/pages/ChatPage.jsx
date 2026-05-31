import React, { useState, useRef, useEffect } from 'react'
import { Box, Typography, IconButton, InputBase, Chip } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import GlassCard from '../components/common/GlassCard'
import UserAvatar from '../components/common/UserAvatar'
import ParticleBackground from '../components/common/ParticleBackground'
import MessageBubble from '../components/Chat/MessageBubble'
import ProductCard from '../components/Chat/ProductCard'
import OrderCard from '../components/Chat/OrderCard'
import QuickReplyBar from '../components/Chat/QuickReplyBar'
import TypingIndicator from '../components/Chat/TypingIndicator'
import { chatList, mockProducts, mockOrders, quickReplies } from '../data/mockData'
import { sendMessage } from '../services/api'

export default function ChatPage() {
  const [selectedChat, setSelectedChat] = useState(chatList[0])
  const [messages, setMessages] = useState([
    { id: 1, content: '您好！欢迎光临丝绸坊🧣 我是智能客服小丝，请问有什么可以帮您？', sender: '客服小丝', timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), isAgent: true }
  ])
  const [isTyping, setIsTyping] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [search, setSearch] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (content) => {
    if (!content.trim()) return
    setMessages(prev => [...prev, {
      id: Date.now(), content, sender: '客户',
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      isAgent: false,
    }])
    setIsTyping(true)
    try {
      const result = await sendMessage(content, sessionId)
      if (result.session_id && !sessionId) setSessionId(result.session_id)
      setMessages(prev => [...prev, {
        id: Date.now() + 1, content: result.response, sender: '客服小丝',
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        isAgent: true,
      }])
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 1, content: '抱歉，服务暂时不可用。', sender: '系统',
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        isAgent: true,
      }])
    } finally { setIsTyping(false) }
  }

  const filtered = chatList.filter(c => c.customerName.includes(search))

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: '#0A0A0F', position: 'relative' }}>
      <ParticleBackground />

      {/* Left sidebar */}
      <GlassCard variant="elevated" sx={{
        width: 280, borderRadius: 0, borderRight: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1,
        borderTopRightRadius: 0, borderBottomRightRadius: 0,
      }}>
        {/* Header */}
        <Box sx={{ p: 2, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, background: 'linear-gradient(135deg, #6C5CE7, #00CEC9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              丝绸坊客服
            </Typography>
            <IconButton component={Link} to="/admin" size="small" sx={{ color: '#9898B0' }}>
              <AdminPanelSettingsIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.8,
            borderRadius: 3, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <SearchIcon sx={{ fontSize: 16, color: '#9898B0' }} />
            <InputBase
              placeholder="搜索会话..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              sx={{ flex: 1, fontSize: 13, color: '#F0F0FF', '& input::placeholder': { color: '#9898B0' } }}
            />
          </Box>
        </Box>

        {/* Chat list */}
        <Box sx={{ flex: 1, overflowY: 'auto', py: 0.5 }}>
          <AnimatePresence>
            {filtered.map((chat, i) => (
              <motion.div
                key={chat.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08, duration: 0.3 }}
                whileHover={{ x: 4, background: 'rgba(255,255,255,0.06)' }}
              >
                <Box
                  onClick={() => setSelectedChat(chat)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5, cursor: 'pointer',
                    bgcolor: selectedChat?.id === chat.id ? 'rgba(108,92,231,0.12)' : 'transparent',
                    borderLeft: selectedChat?.id === chat.id ? '3px solid #6C5CE7' : '3px solid transparent',
                    transition: 'all 0.2s',
                  }}
                >
                  <UserAvatar name={chat.customerName} status={chat.unread > 0 ? 'online' : 'offline'} size={40} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2" sx={{ color: '#F0F0FF', fontWeight: 600, fontSize: 13 }}>{chat.customerName}</Typography>
                      <Typography variant="caption" sx={{ color: '#9898B0', fontSize: 10 }}>{chat.timestamp}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" sx={{ color: '#9898B0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 150 }}>
                        {chat.lastMessage}
                      </Typography>
                      {chat.unread > 0 && (
                        <Box sx={{
                          minWidth: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: 'linear-gradient(135deg, #6C5CE7, #FD79A8)', fontSize: 10, fontWeight: 700, color: '#fff',
                        }}>
                          {chat.unread}
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Box>
              </motion.div>
            ))}
          </AnimatePresence>
        </Box>
      </GlassCard>

      {/* Center - Chat area */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
        {/* Chat header */}
        <GlassCard variant="default" sx={{ borderRadius: 0, borderBottom: '1px solid rgba(255,255,255,0.06)', px: 2, py: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <UserAvatar name={selectedChat?.customerName} status="online" size={36} />
              <Box>
                <Typography variant="subtitle2" sx={{ color: '#F0F0FF', fontWeight: 600 }}>{selectedChat?.customerName}</Typography>
                <Typography variant="caption" sx={{ color: '#00CEC9', fontSize: 11 }}>在线</Typography>
              </Box>
            </Box>
          </Box>
        </GlassCard>

        {/* Messages */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2 }}>
          <AnimatePresence>
            {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
          </AnimatePresence>
          {isTyping && <TypingIndicator user="客服小丝" />}
          <div ref={messagesEndRef} />
        </Box>

        {/* Input */}
        <QuickReplyBar onSend={handleSend} quickReplies={quickReplies} />
      </Box>

      {/* Right panel */}
      <GlassCard variant="elevated" sx={{
        width: 300, borderRadius: 0, borderLeft: '1px solid rgba(255,255,255,0.08)',
        p: 2, overflowY: 'auto', position: 'relative', zIndex: 1,
        borderTopLeftRadius: 0, borderBottomLeftRadius: 0,
      }}>
        <Typography variant="subtitle2" sx={{ color: '#F0F0FF', fontWeight: 700, mb: 2 }}>相关信息</Typography>
        <Typography variant="caption" sx={{ color: '#9898B0', mb: 1, display: 'block' }}>商品推荐</Typography>
        {mockProducts.slice(0, 2).map(p => <ProductCard key={p.id} product={p} />)}
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" sx={{ color: '#9898B0', mb: 1, display: 'block' }}>订单信息</Typography>
          {mockOrders.slice(0, 1).map(o => <OrderCard key={o.orderId} order={o} />)}
        </Box>
      </GlassCard>
    </Box>
  )
}
