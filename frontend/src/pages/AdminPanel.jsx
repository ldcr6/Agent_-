import React, { useState } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import {
  Box, Typography, IconButton, Badge, InputBase, Avatar, Drawer, AppBar, Toolbar,
} from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import SearchIcon from '@mui/icons-material/Search'
import NotificationsIcon from '@mui/icons-material/Notifications'
import DashboardIcon from '@mui/icons-material/Dashboard'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import HistoryIcon from '@mui/icons-material/History'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import MenuIcon from '@mui/icons-material/Menu'
import GlassCard from '../components/common/GlassCard'
import ParticleBackground from '../components/common/ParticleBackground'
import Dashboard from '../components/Dashboard'
import AgentConfig from '../components/AgentConfig'
import DialogHistory from '../components/DialogHistory'

const drawerWidth = 240

const navItems = [
  { text: '数据概览', icon: <DashboardIcon />, path: '/admin' },
  { text: '智能体管理', icon: <SmartToyIcon />, path: '/admin/agents' },
  { text: '对话记录', icon: <HistoryIcon />, path: '/admin/history' },
  { text: '用户对话', icon: <OpenInNewIcon />, path: '/chat', external: true },
]

export default function AdminPanel() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'transparent' }}>
      {/* Logo */}
      <Box sx={{ p: 2.5, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Typography variant="subtitle1" sx={{
          fontWeight: 800,
          background: 'linear-gradient(135deg, #6C5CE7, #00CEC9, #FD79A8)',
          backgroundSize: '200% 200%',
          animation: 'auroraFlow 4s ease infinite',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.5px',
        }}>
          丝绸坊
        </Typography>
        <Typography variant="caption" sx={{ color: '#9898B0' }}>智能客服管理后台</Typography>
      </Box>

      {/* Nav */}
      <Box sx={{ flex: 1, px: 1.5, pt: 2 }}>
        {navItems.map((item, i) => {
          const selected = !item.external && location.pathname === item.path
          return (
            <motion.div
              key={item.text}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ x: 4, background: 'rgba(255,255,255,0.06)' }}
            >
              <Box
                component={item.external ? 'a' : Link}
                {...(item.external ? { href: item.path, target: '_blank' } : { to: item.path })}
                sx={{
                  display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.2, mb: 0.5,
                  borderRadius: 3, textDecoration: 'none', position: 'relative',
                  bgcolor: selected ? 'rgba(108,92,231,0.12)' : 'transparent',
                  color: selected ? '#F0F0FF' : '#9898B0',
                  transition: 'all 0.2s',
                }}
              >
                {selected && (
                  <motion.div
                    layoutId="navIndicator"
                    style={{
                      position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                      width: 3, height: 24, borderRadius: 2,
                      background: 'linear-gradient(180deg, #6C5CE7, #00CEC9)',
                    }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  />
                )}
                {item.icon}
                <Typography variant="body2" sx={{ fontWeight: selected ? 600 : 400, fontSize: 13 }}>
                  {item.text}
                </Typography>
              </Box>
            </motion.div>
          )
        })}
      </Box>

      {/* Footer */}
      <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <Typography variant="caption" sx={{ color: '#9898B0', opacity: 0.5, display: 'block', textAlign: 'center' }}>
          v1.0 · LangGraph · FastAPI
        </Typography>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: '#0A0A0F', position: 'relative' }}>
      <ParticleBackground />

      {/* Top bar */}
      <AppBar position="fixed" elevation={0} sx={{
        bgcolor: 'rgba(10,10,15,0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        color: '#F0F0FF',
        zIndex: 1200,
      }}>
        <Toolbar sx={{ minHeight: '60px !important', px: 2 }}>
          <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 2, display: { sm: 'none' } }}>
            <MenuIcon />
          </IconButton>

          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 0.8,
            borderRadius: 3, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
            maxWidth: 400, flex: 1,
          }}>
            <SearchIcon sx={{ fontSize: 18, color: '#9898B0' }} />
            <InputBase placeholder="搜索对话、智能体..." sx={{ flex: 1, fontSize: 13, color: '#F0F0FF' }} />
          </Box>

          <Box sx={{ flex: 1 }} />

          <IconButton sx={{ color: '#9898B0', mr: 1 }}>
            <Badge badgeContent={3} color="error" variant="dot">
              <NotificationsIcon sx={{ fontSize: 20 }} />
            </Badge>
          </IconButton>
          <Avatar sx={{
            width: 32, height: 32, fontSize: 13, fontWeight: 700,
            background: 'linear-gradient(135deg, #6C5CE7, #00CEC9)',
          }}>丝</Avatar>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth, flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth, boxSizing: 'border-box',
            bgcolor: 'rgba(255,255,255,0.02)',
            backdropFilter: 'blur(20px)',
            borderRight: '1px solid rgba(255,255,255,0.06)',
          },
          display: { xs: 'none', sm: 'block' },
        }}
      >
        {drawer}
      </Drawer>

      {/* Main content */}
      <Box component="main" sx={{
        flexGrow: 1, p: 3, mt: '60px', minHeight: '100vh',
        position: 'relative', zIndex: 1, overflowY: 'auto',
      }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Routes>
              <Route index element={<Dashboard />} />
              <Route path="agents" element={<AgentConfig />} />
              <Route path="history" element={<DialogHistory />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </Box>
    </Box>
  )
}
