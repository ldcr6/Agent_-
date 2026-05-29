import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import AdminPanel from './pages/AdminPanel'
import ChatPage from './pages/ChatPage'

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#D4A574' },
    secondary: { main: '#8B5E3C' },
    background: { default: '#0f0f1a', paper: 'rgba(255,255,255,0.05)' },
  },
  typography: {
    fontFamily: '"Noto Sans SC", sans-serif',
  },
})

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/chat" replace />} />
          <Route path="/admin/*" element={<AdminPanel />} />
          <Route path="/chat" element={<ChatPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}
