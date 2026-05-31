import React from 'react'
import { Box, Avatar } from '@mui/material'
import SmartToyIcon from '@mui/icons-material/SmartToy'

export default function TypingIndicator() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1 }}>
      <Avatar sx={{ width: 32, height: 32, bgcolor: '#FF5000', fontSize: 16 }}>
        <SmartToyIcon sx={{ fontSize: 18 }} />
      </Avatar>
      <Box sx={{
        display: 'flex', gap: 0.6, p: 1.5, borderRadius: '16px 16px 16px 4px',
        bgcolor: '#FFF', border: '1px solid #F0F0F0',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      }}>
        {[0, 1, 2].map(i => (
          <Box key={i} sx={{
            width: 7, height: 7, borderRadius: '50%', bgcolor: '#CCC',
            animation: 'dotBounce 1.2s infinite ease-in-out',
            animationDelay: `${i * 0.15}s`,
          }} />
        ))}
      </Box>
    </Box>
  )
}
