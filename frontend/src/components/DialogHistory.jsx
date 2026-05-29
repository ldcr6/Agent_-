import React, { useState, useEffect } from 'react'
import { Card, CardContent, Typography, Box, List, ListItem, ListItemText, Chip, TextField, Button, CircularProgress, Divider } from '@mui/material'
import RefreshIcon from '@mui/icons-material/Refresh'
import { getSessions, getSession } from '../services/api'

export default function DialogHistory() {
  const [sessions, setSessions] = useState([])
  const [selectedSession, setSelectedSession] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadSessions() }, [])

  const loadSessions = () => {
    setLoading(true)
    getSessions()
      .then(data => setSessions(data.sessions || []))
      .catch(() => setSessions([]))
      .finally(() => setLoading(false))
  }

  const viewSession = async (sessionId) => {
    try {
      const data = await getSession(sessionId)
      setSelectedSession(data)
      setMessages(data.messages || [])
    } catch (e) {
      console.error(e)
    }
  }

  if (loading) return <CircularProgress />

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold" color="primary">📜 对话历史</Typography>
        <Button startIcon={<RefreshIcon />} onClick={loadSessions}>刷新</Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 3 }}>
        {/* Session List */}
        <Card sx={{ width: 320, maxHeight: '70vh', overflow: 'auto' }}>
          <CardContent>
            <Typography variant="subtitle2" gutterBottom>会话列表 ({sessions.length})</Typography>
            <List dense>
              {sessions.map(s => (
                <ListItem
                  key={s.session_id}
                  button
                  selected={selectedSession?.session_id === s.session_id}
                  onClick={() => viewSession(s.session_id)}
                  sx={{ borderBottom: '1px solid #f0f0f0' }}
                >
                  <ListItemText
                    primary={s.session_id.slice(0, 8) + '...'}
                    secondary={`${s.messages?.length || 0} 条消息`}
                  />
                  <Chip label={s.messages?.length || 0} size="small" color="primary" variant="outlined" />
                </ListItem>
              ))}
              {sessions.length === 0 && (
                <ListItem>
                  <ListItemText primary="暂无会话记录" secondary="开始对话后将在此显示" />
                </ListItem>
              )}
            </List>
          </CardContent>
        </Card>

        {/* Message Detail */}
        <Card sx={{ flex: 1, maxHeight: '70vh', overflow: 'auto' }}>
          <CardContent>
            {selectedSession ? (
              <>
                <Typography variant="subtitle2" gutterBottom>
                  会话: {selectedSession.session_id}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {messages.map((msg, i) => (
                  <Box
                    key={i}
                    sx={{
                      display: 'flex',
                      justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      mb: 1.5
                    }}
                  >
                    <Box sx={{
                      maxWidth: '70%',
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: msg.role === 'user' ? 'primary.main' : 'grey.100',
                      color: msg.role === 'user' ? 'white' : 'text.primary',
                    }}>
                      <Typography variant="body2">{msg.content}</Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                        <Typography variant="caption" sx={{ opacity: 0.7 }}>
                          {msg.role === 'user' ? '用户' : msg.agent || '客服'}
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.5 }}>
                          {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : ''}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                ))}
                {messages.length === 0 && (
                  <Typography color="textSecondary" textAlign="center">暂无消息</Typography>
                )}
              </>
            ) : (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography color="textSecondary">← 选择一个会话查看对话详情</Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}
