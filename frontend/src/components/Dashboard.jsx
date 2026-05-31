import React, { useState, useEffect } from 'react'
import { Box, Typography, Grid, Chip, LinearProgress } from '@mui/material'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import ChatIcon from '@mui/icons-material/Chat'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import ErrorIcon from '@mui/icons-material/Error'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord'
import { motion } from 'framer-motion'
import GlassCard from './common/GlassCard'
import { getAgents } from '../services/api'

function StatCard({ title, value, icon, color, delay = 0 }) {
  const [displayValue, setDisplayValue] = useState(0)
  const numericValue = typeof value === 'number' ? value : parseInt(value) || 0

  useEffect(() => {
    if (typeof value !== 'number') return
    let start = 0
    const duration = 800
    const startTime = Date.now()
    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(Math.floor(eased * numericValue))
      if (progress < 1) requestAnimationFrame(animate)
    }
    animate()
  }, [value, numericValue])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ scale: 1.03, boxShadow: `0 0 30px ${color}30` }}
    >
      <GlassCard variant="default" sx={{ p: 0, overflow: 'hidden' }}>
        <Box sx={{ height: 3, background: `linear-gradient(90deg, ${color}, ${color}60)` }} />
        <Box sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
              <Typography variant="caption" sx={{ color: '#9898B0', fontSize: 12, mb: 0.5, display: 'block' }}>{title}</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#F0F0FF', lineHeight: 1 }}>
                {typeof value === 'number' ? displayValue : value}
              </Typography>
            </Box>
            <Box sx={{
              width: 44, height: 44, borderRadius: 3,
              background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {React.cloneElement(icon, { sx: { fontSize: 22, color } })}
            </Box>
          </Box>
        </Box>
      </GlassCard>
    </motion.div>
  )
}

function TrendChart() {
  const data = [45, 62, 78, 53, 89, 96, 72, 85, 68, 92, 75, 88]
  const max = Math.max(...data)

  return (
    <GlassCard variant="default" sx={{ p: 2.5 }}>
      <Typography variant="subtitle2" sx={{ color: '#F0F0FF', fontWeight: 700, mb: 2 }}>📈 会话趋势</Typography>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 0.8, height: 120 }}>
        {data.map((v, i) => (
          <motion.div
            key={i}
            initial={{ height: 0 }}
            animate={{ height: `${(v / max) * 100}%` }}
            transition={{ delay: i * 0.05, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              flex: 1, borderRadius: '4px 4px 0 0', minHeight: 4,
              background: i === data.length - 1
                ? 'linear-gradient(180deg, #6C5CE7, #00CEC9)'
                : 'rgba(108,92,231,0.25)',
            }}
          />
        ))}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
        <Typography variant="caption" sx={{ color: '#9898B0', fontSize: 10 }}>00:00</Typography>
        <Typography variant="caption" sx={{ color: '#9898B0', fontSize: 10 }}>12:00</Typography>
        <Typography variant="caption" sx={{ color: '#9898B0', fontSize: 10 }}>现在</Typography>
      </Box>
    </GlassCard>
  )
}

function HotTopics() {
  const topics = [
    { label: '丝绸围巾推荐', count: 128, trend: '+12%' },
    { label: '订单物流查询', count: 96, trend: '+5%' },
    { label: '退换货流程', count: 73, trend: '-3%' },
    { label: '丝绸保养方法', count: 58, trend: '+20%' },
    { label: '四件套尺寸', count: 42, trend: '+8%' },
  ]
  return (
    <GlassCard variant="default" sx={{ p: 2.5 }}>
      <Typography variant="subtitle2" sx={{ color: '#F0F0FF', fontWeight: 700, mb: 2 }}>🔥 热门问题</Typography>
      {topics.map((t, i) => (
        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
          <Box sx={{
            display: 'flex', alignItems: 'center', py: 1,
            borderBottom: i < topics.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
          }}>
            <Box sx={{
              width: 22, height: 22, borderRadius: 1.5, mr: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700,
              background: i < 3 ? 'linear-gradient(135deg, #6C5CE7, #00CEC9)' : 'rgba(255,255,255,0.06)',
              color: i < 3 ? '#fff' : '#9898B0',
            }}>
              {i + 1}
            </Box>
            <Typography variant="body2" sx={{ flex: 1, color: '#F0F0FF', fontSize: 13 }}>{t.label}</Typography>
            <Typography variant="caption" sx={{ color: '#9898B0', mr: 1 }}>{t.count}次</Typography>
            <Typography variant="caption" sx={{ color: t.trend.startsWith('+') ? '#00CEC9' : '#FD79A8', fontSize: 11 }}>{t.trend}</Typography>
          </Box>
        </motion.div>
      ))}
    </GlassCard>
  )
}

export default function Dashboard() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAgents().then(data => setAgents(data.agents || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <LinearProgress sx={{ '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg, #6C5CE7, #00CEC9)' } }} />

  const totalRequests = agents.reduce((s, a) => s + (a.request_count || 0), 0)
  const totalErrors = agents.reduce((s, a) => s + (a.error_count || 0), 0)
  const enabledCount = agents.filter(a => a.enabled).length

  const stats = [
    { title: '智能体总数', value: agents.length, icon: <SmartToyIcon />, color: '#6C5CE7' },
    { title: '运行中', value: enabledCount, icon: <TrendingUpIcon />, color: '#00CEC9' },
    { title: '总请求数', value: totalRequests, icon: <ChatIcon />, color: '#FD79A8' },
    { title: '错误数', value: totalErrors, icon: <ErrorIcon />, color: '#FF6B6B' },
  ]

  return (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5, color: '#F0F0FF' }}>📊 数据概览</Typography>
      <Typography variant="body2" sx={{ color: '#9898B0', mb: 3 }}>实时监控智能客服系统运行状态</Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {stats.map((s, i) => (
          <Grid item xs={12} sm={6} md={3} key={s.title}>
            <StatCard {...s} delay={i * 0.1} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}><TrendChart /></Grid>
        <Grid item xs={12} md={4}><HotTopics /></Grid>
      </Grid>

      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: '#F0F0FF' }}>🤖 智能体状态</Typography>
      <Grid container spacing={2}>
        {agents.map((agent, i) => (
          <Grid item xs={12} md={6} key={agent.name}>
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <GlassCard variant="default" sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{
                      width: 40, height: 40, borderRadius: 3,
                      background: agent.enabled ? 'rgba(108,92,231,0.15)' : 'rgba(255,255,255,0.06)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <SmartToyIcon sx={{ fontSize: 20, color: agent.enabled ? '#6C5CE7' : '#9898B0' }} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ color: '#F0F0FF', fontWeight: 600 }}>{agent.name}</Typography>
                      <Typography variant="caption" sx={{ color: '#9898B0' }}>{agent.description}</Typography>
                    </Box>
                  </Box>
                  <Chip
                    label={agent.enabled ? '运行中' : '已停用'}
                    size="small"
                    icon={agent.enabled ? <FiberManualRecordIcon sx={{ fontSize: '10px !important', color: '#00CEC9 !important', animation: 'onlinePulse 2s infinite' }} /> : undefined}
                    sx={{
                      bgcolor: agent.enabled ? 'rgba(0,206,201,0.1)' : 'rgba(255,255,255,0.06)',
                      color: agent.enabled ? '#00CEC9' : '#9898B0',
                      border: `1px solid ${agent.enabled ? 'rgba(0,206,201,0.25)' : 'rgba(255,255,255,0.08)'}`,
                      fontSize: 11, height: 24,
                    }}
                  />
                </Box>
                <Box sx={{ display: 'flex', gap: 3 }}>
                  <Typography variant="caption" sx={{ color: '#9898B0' }}>请求: {agent.request_count || 0}</Typography>
                  <Typography variant="caption" sx={{ color: '#9898B0' }}>错误: {agent.error_count || 0}</Typography>
                  <Typography variant="caption" sx={{ color: agent.enabled ? '#00CEC9' : '#9898B0' }}>
                    {agent.enabled ? '● 运行中' : '○ 已停止'}
                  </Typography>
                </Box>
              </GlassCard>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
