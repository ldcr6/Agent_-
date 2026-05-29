import React, { useState, useRef, useEffect } from 'react'
import { Box, TextField, IconButton, Typography, Avatar, Chip, CircularProgress } from '@mui/material'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import PersonIcon from '@mui/icons-material/Person'
import { sendMessage } from '../services/api'
import ParticleBackground from './ParticleBackground'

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

  const handleSend = async () => {
    if (!input.trim() || loading) return
    const userMsg = { role: 'user', content: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    try {
      const result = await sendMessage(input, sessionId)
      if (result.session_id && !sessionId) setSessionId(result.session_id)
      setMessages(prev => [...prev, {
        role: 'assistant', content: result.response,
        agent: result.agent, intent: result.intent
      }])
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant', content: '抱歉，服务暂时不可用。',
        agent: 'system'
      }])
    } finally { setLoading(false) }
  }

  return (
    <Box sx={{ height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <ParticleBackground />

      {/* Header */}
      <Box sx={{
        position: 'relative', zIndex: 2, p: 2.5,
        background: 'linear-gradient(135deg, rgba(139,94,60,0.85), rgba(45,24,16,0.9))',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(212,165,116,0.3)',
        display: 'flex', alignItems: 'center', gap: 2,
      }}>
        <Avatar sx={{ bgcolor: '#D4A574', width: 44, height: 44, boxShadow: '0 0 20px rgba(212,165,116,0.5)' }}>
          <SmartToyIcon />
        </Avatar>
        <Box>
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, letterSpacing: 1 }}>
            🧣 丝绸坊智能客服
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
            LangGraph · FastAPI · MiMo AI
          </Typography>
        </Box>
      </Box>

      {/* Messages */}
      <Box sx={{
        position: 'relative', zIndex: 2,
        height: 'calc(100vh - 160px)', overflow: 'auto', p: 3,
        '&::-webkit-scrollbar': { width: 4 },
        '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(212,165,116,0.3)', borderRadius: 2 },
      }}>
        {messages.map((msg, i) => (
          <Box key={i} sx={{
            display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            mb: 2, animation: 'fadeIn 0.3s ease-in',
          }}>
            {msg.role !== 'user' && (
              <Avatar sx={{
                bgcolor: 'rgba(139,94,60,0.8)', mr: 1.5, width: 36, height: 36,
                boxShadow: '0 0 12px rgba(139,94,60,0.4)',
                backdropFilter: 'blur(10px)',
              }}>
                <SmartToyIcon sx={{ fontSize: 20 }} />
              </Avatar>
            )}
            <Box sx={{
              maxWidth: '72%', p: 2, borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              background: msg.role === 'user'
                ? 'linear-gradient(135deg, rgba(139,94,60,0.9), rgba(180,120,70,0.85))'
                : 'rgba(255,255,255,0.08)',
              backdropFilter: 'blur(20px)',
              border: msg.role === 'user'
                ? '1px solid rgba(212,165,116,0.4)'
                : '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              boxShadow: msg.role === 'user'
                ? '0 4px 20px rgba(139,94,60,0.3)'
                : '0 4px 20px rgba(0,0,0,0.2)',
            }}>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: '0.9rem' }}>
                {msg.content}
              </Typography>
              {msg.agent && msg.role !== 'user' && (
                <Chip
                  label={msg.agent}
                  size="small"
                  sx={{
                    mt: 1, fontSize: 10, height: 20,
                    bgcolor: 'rgba(212,165,116,0.15)', color: '#D4A574',
                    border: '1px solid rgba(212,165,116,0.3)',
                  }}
                />
              )}
            </Box>
            {msg.role === 'user' && (
              <Avatar sx={{
                bgcolor: 'rgba(212,165,116,0.7)', ml: 1.5, width: 36, height: 36,
                boxShadow: '0 0 12px rgba(212,165,116,0.3)',
              }}>
                <PersonIcon sx={{ fontSize: 20 }} />
              </Avatar>
            )}
          </Box>
        ))}
        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pl: 6 }}>
            <CircularProgress size={18} sx={{ color: '#D4A574' }} />
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)', fontStyle: 'italic' }}>
              小丝正在思考...
            </Typography>
          </Box>
        )}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input */}
      <Box sx={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 3,
        p: 2, display: 'flex', gap: 1.5, alignItems: 'center',
        background: 'linear-gradient(180deg, transparent, rgba(15,15,26,0.95) 30%)',
        backdropFilter: 'blur(20px)',
      }}>
        <TextField
          fullWidth size="small"
          placeholder="输入消息..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={loading}
          sx={{
            '& .MuiOutlinedInput-root': {
              color: '#fff',
              borderRadius: 3,
              bgcolor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(212,165,116,0.2)',
              '&:hover': { border: '1px solid rgba(212,165,116,0.4)' },
              '&.Mui-focused': { border: '1px solid rgba(212,165,116,0.6)' },
              '& fieldset': { border: 'none' },
            },
            '& .MuiInputBase-input::placeholder': { color: 'rgba(255,255,255,0.3)' },
          }}
        />
        <IconButton
          onClick={handleSend}
          disabled={loading || !input.trim()}
          sx={{
            bgcolor: 'rgba(139,94,60,0.8)', color: '#fff',
            width: 44, height: 44,
            boxShadow: '0 0 20px rgba(139,94,60,0.4)',
            '&:hover': { bgcolor: 'rgba(180,120,70,0.9)', boxShadow: '0 0 30px rgba(139,94,60,0.6)' },
            '&.Mui-disabled': { bgcolor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.2)' },
          }}
        >
          <SendRoundedIcon />
        </IconButton>
      </Box>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </Box>
  )
}
