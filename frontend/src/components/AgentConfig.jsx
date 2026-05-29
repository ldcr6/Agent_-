import React, { useState, useEffect } from 'react'
import { Card, CardContent, Typography, Box, Switch, TextField, Button, Grid, Chip, Alert, CircularProgress } from '@mui/material'
import SaveIcon from '@mui/icons-material/Save'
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
        list.forEach(a => { cfg[a.name] = { llm_url: '', api_key: '', model_version: '' } })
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
    } catch (e) {
      setMessage({ type: 'error', text: '操作失败' })
    }
  }

  const handleSave = async (agentId) => {
    setSaving(agentId)
    try {
      const cfg = configs[agentId] || {}
      await updateAgentConfig(agentId, cfg)
      setMessage({ type: 'success', text: '配置已保存' })
    } catch (e) {
      setMessage({ type: 'error', text: '保存失败' })
    } finally {
      setSaving(null)
    }
  }

  const updateConfig = (agentId, field, value) => {
    setConfigs(prev => ({
      ...prev,
      [agentId]: { ...prev[agentId], [field]: value }
    }))
  }

  if (loading) return <CircularProgress />

  return (
    <Box>
      <Typography variant="h5" gutterBottom fontWeight="bold" color="primary">⚙️ 智能体配置管理</Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        配置各智能体的 LLM URL、API Key 和模型版本，支持动态启用/禁用
      </Typography>

      {message && (
        <Alert severity={message.type} onClose={() => setMessage(null)} sx={{ mb: 2 }}>
          {message.text}
        </Alert>
      )}

      <Grid container spacing={3}>
        {agents.map(agent => (
          <Grid item xs={12} key={agent.name}>
            <Card sx={{ border: agent.enabled ? '2px solid #4CAF50' : '2px solid #ccc' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box>
                    <Typography variant="h6">{agent.name}</Typography>
                    <Typography variant="body2" color="textSecondary">{agent.description}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label={agent.enabled ? '已启用' : '已停用'} color={agent.enabled ? 'success' : 'default'} size="small" />
                    <Switch
                      checked={agent.enabled}
                      onChange={(e) => handleToggle(agent.name, e.target.checked)}
                      color="primary"
                    />
                  </Box>
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth size="small" label="LLM URL"
                      placeholder="https://api.openai.com/v1"
                      value={configs[agent.name]?.llm_url || ''}
                      onChange={(e) => updateConfig(agent.name, 'llm_url', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth size="small" label="API Key" type="password"
                      placeholder="sk-..."
                      value={configs[agent.name]?.api_key || ''}
                      onChange={(e) => updateConfig(agent.name, 'api_key', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth size="small" label="模型版本"
                      placeholder="gpt-4"
                      value={configs[agent.name]?.model_version || ''}
                      onChange={(e) => updateConfig(agent.name, 'model_version', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={1}>
                    <Button
                      fullWidth variant="contained" color="primary"
                      startIcon={saving === agent.name ? <CircularProgress size={16} /> : <SaveIcon />}
                      onClick={() => handleSave(agent.name)}
                      disabled={saving === agent.name}
                    >
                      保存
                    </Button>
                  </Grid>
                </Grid>

                <Box sx={{ mt: 2, display: 'flex', gap: 3 }}>
                  <Typography variant="caption" color="textSecondary">
                    请求次数: {agent.request_count || 0}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    错误次数: {agent.error_count || 0}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    状态: {agent.initialized ? '已初始化' : '未初始化'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
