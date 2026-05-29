import React, { useState, useEffect } from 'react'
import { Grid, Card, CardContent, Typography, Box, Chip, LinearProgress } from '@mui/material'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import ChatIcon from '@mui/icons-material/Chat'
import SpeedIcon from '@mui/icons-material/Speed'
import MemoryIcon from '@mui/icons-material/Memory'
import { getAgents } from '../services/api'

export default function Dashboard() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAgents()
      .then(data => setAgents(data.agents || []))
      .catch(() => setAgents([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LinearProgress />

  const stats = [
    { title: '智能体总数', value: agents.length, icon: <SmartToyIcon />, color: '#8B5E3C' },
    { title: '已启用', value: agents.filter(a => a.enabled).length, icon: <ChatIcon />, color: '#4CAF50' },
    { title: '总请求数', value: agents.reduce((s, a) => s + (a.request_count || 0), 0), icon: <SpeedIcon />, color: '#2196F3' },
    { title: '错误总数', value: agents.reduce((s, a) => s + (a.error_count || 0), 0), icon: <MemoryIcon />, color: '#F44336' },
  ]

  return (
    <Box>
      <Typography variant="h5" gutterBottom fontWeight="bold" color="primary">📊 系统概览</Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map(s => (
          <Grid item xs={12} sm={6} md={3} key={s.title}>
            <Card sx={{ borderLeft: `4px solid ${s.color}` }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="textSecondary" variant="body2">{s.title}</Typography>
                    <Typography variant="h4" fontWeight="bold">{s.value}</Typography>
                  </Box>
                  <Box sx={{ color: s.color, opacity: 0.3 }}>{React.cloneElement(s.icon, { sx: { fontSize: 48 } })}</Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="h6" gutterBottom fontWeight="bold" color="primary">🤖 智能体状态</Typography>
      <Grid container spacing={2}>
        {agents.map(agent => (
          <Grid item xs={12} md={6} key={agent.name}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle1" fontWeight="bold">{agent.name}</Typography>
                  <Chip
                    label={agent.enabled ? '运行中' : '已停用'}
                    color={agent.enabled ? 'success' : 'default'}
                    size="small"
                  />
                </Box>
                <Typography variant="body2" color="textSecondary" gutterBottom>{agent.description || '智能体服务'}</Typography>
                <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                  <Typography variant="caption">请求: {agent.request_count || 0}</Typography>
                  <Typography variant="caption">错误: {agent.error_count || 0}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
