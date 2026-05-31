import React from 'react'
import { Box, Typography } from '@mui/material'
import { motion } from 'framer-motion'

export default function TypingIndicator({ user = '对方' }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.6,
        px: 2,
        py: 1.5,
        borderRadius: '20px 20px 20px 4px',
        background: 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}>
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2, ease: 'easeInOut' }}
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#6C5CE7',
            }}
          />
        ))}
      </Box>
      <Typography variant="caption" sx={{ color: '#9898B0', fontSize: 12 }}>
        {user} 正在输入
      </Typography>
    </Box>
  )
}
