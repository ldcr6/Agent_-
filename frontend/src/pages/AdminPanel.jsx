import React, { useState } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { Box, Drawer, List, ListItem, ListItemIcon, ListItemText, AppBar, Toolbar, Typography, IconButton, Divider } from '@mui/material'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import ChatIcon from '@mui/icons-material/Chat'
import HistoryIcon from '@mui/icons-material/History'
import DashboardIcon from '@mui/icons-material/Dashboard'
import MenuIcon from '@mui/icons-material/Menu'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Dashboard from '../components/Dashboard'
import AgentConfig from '../components/AgentConfig'
import DialogHistory from '../components/DialogHistory'

const drawerWidth = 260

const navItems = [
  { text: '仪表盘', icon: <DashboardIcon />, path: '/admin' },
  { text: '智能体管理', icon: <SmartToyIcon />, path: '/admin/agents' },
  { text: '对话历史', icon: <HistoryIcon />, path: '/admin/history' },
  { text: '用户对话', icon: <OpenInNewIcon />, path: '/chat', external: true },
]

export default function AdminPanel() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const drawer = (
    <Box sx={{ height: '100%', background: 'linear-gradient(180deg, #1a0f0a, #0f0f1a)' }}>
      <Toolbar sx={{ bgcolor: 'transparent', borderBottom: '1px solid rgba(212,165,116,0.2)' }}>
        <Typography variant="h6" noWrap sx={{ color: '#D4A574', fontWeight: 700 }}>🧣 丝绸坊管理</Typography>
      </Toolbar>
      <Divider sx={{ borderColor: 'rgba(212,165,116,0.1)' }} />
      <List>
        {navItems.map(item => (
          <ListItem
            key={item.text}
            component={item.external ? 'a' : Link}
            {...(item.external ? { href: item.path, target: '_blank' } : { to: item.path })}
            selected={!item.external && location.pathname === item.path}
            sx={{
              '&.Mui-selected': { bgcolor: 'rgba(212,165,116,0.15)', borderLeft: '3px solid #D4A574' },
              '&:hover': { bgcolor: 'rgba(212,165,116,0.08)' },
              textDecoration: 'none', color: 'rgba(255,255,255,0.7)',
              borderLeft: '3px solid transparent',
            }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#0f0f1a' }}>
      <AppBar position="fixed" sx={{
        background: 'linear-gradient(135deg, rgba(26,15,10,0.95), rgba(15,15,26,0.95))',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(212,165,116,0.2)',
        boxShadow: 'none',
      }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 2, display: { sm: 'none' } }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap sx={{ color: '#D4A574', fontWeight: 700 }}>
            🧣 丝绸电商智能客服系统
          </Typography>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth, flexShrink: 0,
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', borderRight: '1px solid rgba(212,165,116,0.1)', bgcolor: 'transparent' },
          display: { xs: 'none', sm: 'block' },
        }}
      >
        {drawer}
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8, minHeight: '100vh' }}>
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="agents" element={<AgentConfig />} />
          <Route path="history" element={<DialogHistory />} />
        </Routes>
      </Box>
    </Box>
  )
}
