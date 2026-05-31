import React, { useState, useEffect } from 'react'
import { Box, Typography, Switch, TextField, Grid, Chip, Alert, CircularProgress } from '@mui/material'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import { motion } from 'framer-motion'
import GlassCard from './common/GlassCard'
import GradientButton from './common/GradientButton'
import { getAgents, updateAgentConfig, toggleAgent } from '../services/api'

export default function AgentConfig() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(null)
  const [message, setMessage] = useState(null)
  const [configs, setConfigs] = useState({})

  useEffect(() => {
    loadAgents()
  }, [])

  const loadAgents = () => {
    setLoading(true)
    getAgents()
      .then(data => {
        const list = data.agents || []
        setAgents(list)
        const cfg = {}
        list.forEach(a => {
          const c = a.config || {}
          cfg[a.name] = { llm_url: c.llm_url || '', api_key: c.api_key || '', model_version: c.model_version || '' }
        })
        setConfigs(cfg)
      })
      .catch(() => setAgents([]))
      .finally(() => setLoading(false))
  }

  const handleToggle = async (agentId, enabled) => {
    try {
      await toggleAgent(agentId, enabled)
      loadAgents()
      setMessage({ type: 'success', text: `智能体已${enabled ? '启用' : '停用'}` })
    } catch { setMessage({ type: 'error', text: '操作失败' }) }
  }

  const handleSave = async (agentId) => {
    setSaving(agentId)
    try {
      await updateAgentConfig(agentId, configs[agentId] || {})
      setMessage({ type: 'success', text: '配置已保存' })
    } catch { setMessage({ type: 'error', text: '保存失败' }) }
    finally { setSaving(null) }
  }

  const updateConfig = (agentId, field, value) => {
    setConfigs(prev => ({ ...prev, [agentId]: { ...prev[agentId], [field]: value } }))
  }

  if (loading) return <CircularProgress sx={{ color: '#6C5CE7' }} />

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 3,
      bgcolor: 'rgba(255,255,255,0.04)',
      color: '#F0F0FF',
      fontSize: 13,
      '& fieldset': { borderColor: 'rgba(255,255,255,0.08)' },
      '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
      '&.Mui-focused fieldset': { borderColor: '#6C5CE7' },
    },
    '& .MuiInputLabel-root': { color: '#9898B0', fontSize: 13 },
    '& .MuiInputLabel-root.Mui-focused': { color: '#6C5CE7' },
  }

  return (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 800, color: '#F0F0FF', mb: 0.5 }}>
        ⚙️ 智能体配置管理
      </Typography>
      <Typography variant="body2" sx={{ color: '#9898B0', mb: 3 }}>
        配置各智能体的 LLM URL、API Key 和模型版本，支持动态启用/禁用
      </Typography>

      {message && (
        <Alert severity={message.type} onClose={() => setMessage(null)} sx={{
          mb: 2, borderRadius: 3,
          bgcolor: message.type === 'success' ? 'rgba(0,206,201,0.1)' : 'rgba(255,107,107,0.1)',
          color: '#F0F0FF', border: `1px solid ${message.type === 'success' ? 'rgba(0,206,201,0.25)' : 'rgba(255,107,107,0.25)'}`,
          '& .MuiAlert-icon': { color: message.type === 'success' ? '#00CEC9' : '#FF6B6B' },
        }}>
          {message.text}
        </Alert>
      )}

      <Grid container spacing={2}>
        {agents.map((agent, i) => (
          <Grid item xs={12} key={agent.name}>
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <GlassCard variant={agent.enabled ? 'glow' : 'default'} sx={{ p: 0, overflow: 'hidden' }}>
                <Box sx={{ height: 2, background: agent.enabled ? 'linear-gradient(90deg, #6C5CE7, #00CEC9)' : 'rgba(255,255,255,0.06)' }} />
                <Box sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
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
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        label={agent.enabled ? '已启用' : '已停用'}
                        size="small"
                        sx={{
                          bgcolor: agent.enabled ? 'rgba(0,206,201,0.1)' : 'rgba(255,255,255,0.06)',
                          color: agent.enabled ? '#00CEC9' : '#9898B0',
                          border: `1px solid ${agent.enabled ? 'rgba(0,206,201,0.25)' : 'rgba(255,255,255,0.08)'}`,
                          fontSize: 11, height: 22,
                        }}
                      />
                      <Switch
                        checked={agent.enabled}
                        onChange={e => handleToggle(agent.name, e.target.checked)}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: '#6C5CE7' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#6C5CE7' },
                        }}
                      />
                    </Box>
                  </Box>

                  <Grid container spacing={2}>
                    <Grid item xs={12} md={4}>
                      <TextField fullWidth size="small" label="LLM URL" placeholder="http://localhost:11434/v1"
                        value={configs[agent.name]?.llm_url || ''} onChange={e => updateConfig(agent.name, 'llm_url', e.target.value)}
                        sx={inputSx} />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField fullWidth size="small" label="API Key" type="password" placeholder="sk-..."
                        value={configs[agent.name]?.api_key || ''} onChange={e => updateConfig(agent.name, 'api_key', e.target.value)}
                        sx={inputSx} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField fullWidth size="small" label="模型版本" placeholder="qwen2.5:7b"
                        value={configs[agent.name]?.model_version || ''} onChange={e => updateConfig(agent.name, 'model_version', e.target.value)}
                        sx={inputSx} />
                    </Grid>
                    <Grid item xs={12} md={1} sx={{ display: 'flex', alignItems: 'center' }}>
                      <GradientButton onClick={() => handleSave(agent.name)} loading={saving === agent.name} sx={{ width: '100%', py: 1 }}>
                        保存
                      </GradientButton>
                    </Grid>
                  </Grid>

                  <Box sx={{ display: 'flex', gap: 3, mt: 2 }}>
                    <Typography variant="caption" sx={{ color: '#9898B0' }}>请求: {agent.request_count || 0}</Typography>
                    <Typography variant="caption" sx={{ color: '#9898B0' }}>错误: {agent.error_count || 0}</Typography>
                    <Typography variant="caption" sx={{ color: agent.initialized ? '#00CEC9' : '#FD79A8' }}>
                      {agent.initialized ? '● 已初始化' : '○ 未初始化'}
                    </Typography>
                  </Box>
                </Box>
              </GlassCard>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
