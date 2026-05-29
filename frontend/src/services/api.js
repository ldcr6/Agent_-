import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const sendMessage = (message, sessionId) =>
  api.post('/chat/', { message, session_id: sessionId }).then(r => r.data)

export const getAgents = () => api.get('/agents/').then(r => r.data)

export const getAgentConfig = (agentId) =>
  api.get(`/agents/${agentId}`).then(r => r.data)

export const updateAgentConfig = (agentId, config) =>
  api.put(`/agents/${agentId}/config`, config).then(r => r.data)

export const toggleAgent = (agentId, enabled) =>
  api.post(`/agents/${agentId}/toggle?enabled=${enabled}`).then(r => r.data)

export const getSessions = (limit = 50) =>
  api.get(`/sessions/?limit=${limit}`).then(r => r.data)

export const getSession = (sessionId) =>
  api.get(`/sessions/${sessionId}`).then(r => r.data)

export const deleteSession = (sessionId) =>
  api.delete(`/sessions/${sessionId}`).then(r => r.data)

export const getChatHistory = (sessionId, limit = 50) =>
  api.get(`/chat/history/${sessionId}?limit=${limit}`).then(r => r.data)

export default api
