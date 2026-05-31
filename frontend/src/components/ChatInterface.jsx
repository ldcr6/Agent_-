import React, { useState, useRef, useEffect } from 'react'
import { Box, TextField, IconButton, Typography, Avatar, Chip, InputAdornment } from '@mui/material'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import PersonIcon from '@mui/icons-material/Person'
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import { sendMessage } from '../services/api'
import ProductCard from './ProductCard'
import OrderCard from './OrderCard'
import QuickReply from './QuickReply'
import TypingIndicator from './TypingIndicator'

function parseMessageContent(content) {
  const products = []
  const lines = content.split('\n')
  let currentProduct = null
  let cleanText = ''

  for (const line of lines) {
    const priceMatch = line.match(/价格[：:]\s*¥?\s*([\d.]+)/)
    const nameMatch = line.match(/^\d+\.\s*(.+)/)
    const materialMatch = line.match(/材质[：:]\s*(.+)/)

    if (nameMatch && !line.includes('推荐理由')) {
      if (currentProduct) products.push(currentProduct)
      currentProduct = { name: nameMatch[1].trim() }
      continue
    }
    if (priceMatch && currentProduct) {
      currentProduct.price = priceMatch[1]
      continue
    }
    if (materialMatch && currentProduct) {
      currentProduct.material = materialMatch[1].trim()
      continue
    }
    if (line.includes('推荐理由') && currentProduct) {
      const reasonMatch = line.match(/推荐理由[：:]\s*(.+)/)
      if (reasonMatch) currentProduct.reason = reasonMatch[1].trim()
      continue
    }
    cleanText += line + '\n'
  }
  if (currentProduct) products.push(currentProduct)
  return { text: cleanText.trim(), products }
}

function parseOrderInfo(content) {
  const orderId = content.match(/订单\s*(\S+)\s*状态/)
  const product = content.match(/商品[：:]\s*(.+)/)
  const amount = content.match(/金额[：:]\s*¥?\s*([\d.]+)/)
  const carrier = content.match(/物流[：:]\s*(.+?)[，,]/)
  const trackingNo = content.match(/运单号\s*(\S+)/)
  const eta = content.match(/预计送达[：:]\s*(.+)/)
  const status = content.match(/状态[：:]\s*(\S+)/)

  if (!orderId) return null
  return {
    orderId: orderId[1],
    product: product?.[1],
    amount: amount?.[1],
    carrier: carrier?.[1],
    trackingNo: trackingNo?.[1],
    eta: eta?.[1],
    status: status?.[1] === '已发货' ? 'shipped' : status?.[1] === '已送达' ? 'delivered' : 'pending',
  }
}

export default function ChatInterface() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '您好！欢迎光临丝绸坊🧣 我是智能客服小丝，请问有什么可以帮您的？', agent: 'dialogue_management' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (text) => {
    const msg = text || input
    if (!msg.trim() || loading) return
    const userMsg = { role: 'user', content: msg }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    try {
      const result = await sendMessage(msg, sessionId)
      if (result.session_id && !sessionId) setSessionId(result.session_id)
      setMessages(prev => [...prev, {
        role: 'assistant', content: result.response,
        agent: result.agent, intent: result.intent
      }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant', content: '抱歉，服务暂时不可用，请稍后再试。',
        agent: 'system'
      }])
    } finally { setLoading(false) }
  }

  const renderMessage = (msg, i) => {
    const isUser = msg.role === 'user'
    const { text, products } = isUser ? { text: msg.content, products: [] } : parseMessageContent(msg.content)
    const order = isUser ? null : parseOrderInfo(msg.content)

    return (
      <Box key={i} sx={{
        display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start',
        mb: 2, px: 2,
        animation: isUser ? 'slideInRight 0.3s ease-out' : 'slideInLeft 0.3s ease-out',
      }}>
        {!isUser && (
          <Avatar sx={{
            bgcolor: '#FF5000', mr: 1, width: 36, height: 36,
            boxShadow: '0 2px 8px rgba(255,80,0,0.25)',
          }}>
            <SmartToyIcon sx={{ fontSize: 20 }} />
          </Avatar>
        )}
        <Box sx={{ maxWidth: '75%', display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{
            p: 1.5, px: 2,
            borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
            bgcolor: isUser ? '#FF5000' : '#FFFFFF',
            color: isUser ? '#FFFFFF' : '#333',
            border: isUser ? 'none' : '1px solid #F0F0F0',
            boxShadow: isUser
              ? '0 2px 8px rgba(255,80,0,0.2)'
              : '0 1px 4px rgba(0,0,0,0.06)',
          }}>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 14 }}>
              {text}
            </Typography>
            {msg.agent && !isUser && (
              <Chip label={msg.agent} size="small" sx={{
                mt: 1, height: 20, fontSize: 10,
                bgcolor: '#FFF0E6', color: '#FF5000', border: '1px solid #FFDDD0',
              }} />
            )}
          </Box>
          {products.length > 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {products.map((p, j) => <ProductCard key={j} product={p} />)}
            </Box>
          )}
          {order && <OrderCard order={order} />}
        </Box>
        {isUser && (
          <Avatar sx={{
            bgcolor: '#FF8533', ml: 1, width: 36, height: 36,
            boxShadow: '0 2px 8px rgba(255,133,51,0.2)',
          }}>
            <PersonIcon sx={{ fontSize: 20 }} />
          </Avatar>
        )}
      </Box>
    )
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#F5F5F5' }}>
      {/* Quick reply bar */}
      <QuickReply onSelect={handleSend} />

      {/* Messages */}
      <Box sx={{
        flex: 1, overflow: 'auto', py: 2,
        '&::-webkit-scrollbar': { width: 4 },
        '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(0,0,0,0.1)', borderRadius: 2 },
      }}>
        {messages.map(renderMessage)}
        {loading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input */}
      <Box sx={{
        p: 1.5, display: 'flex', gap: 1, alignItems: 'center',
        bgcolor: '#FFFFFF', borderTop: '1px solid #F0F0F0',
        boxShadow: '0 -2px 8px rgba(0,0,0,0.04)',
      }}>
        <IconButton size="small" sx={{ color: '#999' }}>
          <EmojiEmotionsIcon sx={{ fontSize: 22 }} />
        </IconButton>
        <IconButton size="small" sx={{ color: '#999' }}>
          <AttachFileIcon sx={{ fontSize: 22 }} />
        </IconButton>
        <TextField
          fullWidth size="small"
          placeholder="输入您想咨询的问题..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
          disabled={loading}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 3, bgcolor: '#F8F8F8', fontSize: 14,
              '& fieldset': { borderColor: '#E8E8E8' },
              '&:hover fieldset': { borderColor: '#FF5000' },
              '&.Mui-focused fieldset': { borderColor: '#FF5000', borderWidth: 1 },
            },
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => handleSend()}
                  disabled={loading || !input.trim()}
                  sx={{
                    bgcolor: '#FF5000', color: '#fff', width: 36, height: 36,
                    '&:hover': { bgcolor: '#E64500' },
                    '&.Mui-disabled': { bgcolor: '#F0F0F0', color: '#CCC' },
                  }}
                >
                  <SendRoundedIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Box>
    </Box>
  )
}
