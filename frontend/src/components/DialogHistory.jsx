import React, { useState, useEffect } from 'react'
import { Box, Typography, Chip, CircularProgress, InputBase } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import ChatIcon from '@mui/icons-material/Chat'
import { motion } from 'framer-motion'
import GlassCard from './common/GlassCard'
import { getSessions } from '../services/api'

export default function DialogHistory() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    getSessions()
      .then(data => setSessions(data.sessions || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <CircularProgress sx={{ color: '#6C5CE7' }} />

  const filtered = sessions.filter(s =>
    (s.session_id || '').includes(search) || (s.last_message || '').includes(search)
  )

  return (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 800, color: '#F0F0FF', mb: 0.5 }}>📋 对话记录</Typography>
      <Typography variant="body2" sx={{ color: '#9898B0', mb: 2 }}>查看历史会话和对话详情</Typography>

      <GlassCard variant="default" sx={{ p: 1.5, mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SearchIcon sx={{ fontSize: 18, color: '#9898B0' }} />
          <InputBase
            placeholder="搜索会话..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            sx={{ flex: 1, fontSize: 13, color: '#F0F0FF' }}
          />
        </Box>
      </GlassCard>

      {filtered.length === 0 ? (
        <GlassCard variant="default" sx={{ p: 4, textAlign: 'center' }}>
          <ChatIcon sx={{ fontSize: 48, color: '#6C5CE7', mb: 1, opacity: 0.5 }} />
          <Typography variant="body2" sx={{ color: '#9898B0' }}>暂无对话记录</Typography>
        </GlassCard>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {filtered.map((session, i) => (
            <motion.div key={session.session_id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <GlassCard variant="interactive" sx={{ p: 2, cursor: 'pointer' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" sx={{ color: '#F0F0FF', fontWeight: 600, mb: 0.5 }}>
                      会话 {session.session_id?.substring(0, 8) || '未知'}...
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#9898B0', display: 'block' }}>
                      消息数: {session.message_count || 0} · 最后活动: {session.last_activity || '—'}
                    </Typography>
                  </Box>
                  <Chip
                    label={`${session.message_count || 0} 条`}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(108,92,231,0.12)', color: '#6C5CE7',
                      border: '1px solid rgba(108,92,231,0.25)', fontSize: 11, height: 22,
                    }}
                  />
                </Box>
              </GlassCard>
            </motion.div>
          ))}
        </Box>
      )}
    </Box>
  )
}
