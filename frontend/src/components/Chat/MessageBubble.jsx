import React from 'react'
import { Box, Typography } from '@mui/material'
import { motion } from 'framer-motion'

export default function MessageBubble({ message }) {
  const { content, sender, timestamp, isAgent } = message

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, x: isAgent ? -20 : 20 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      style={{
        display: 'flex',
        justifyContent: isAgent ? 'flex-start' : 'flex-end',
        marginBottom: 16,
      }}
    >
      <Box sx={{ maxWidth: '70%' }}>
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderRadius: isAgent ? '20px 20px 20px 4px' : '20px 20px 4px 20px',
            background: isAgent
              ? 'rgba(255,255,255,0.06)'
              : 'linear-gradient(135deg, #6C5CE7, #00CEC9)',
            backdropFilter: 'blur(10px)',
            border: isAgent ? '1px solid rgba(255,255,255,0.08)' : 'none',
            boxShadow: isAgent
              ? 'none'
              : '0 0 20px rgba(108,92,231,0.3), 0 0 40px rgba(108,92,231,0.1)',
          }}
        >
          <Typography variant="body2" sx={{ color: '#F0F0FF', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {content}
          </Typography>
        </Box>
        <Typography variant="caption" sx={{
          color: '#9898B0',
          fontSize: 11,
          mt: 0.5,
          display: 'block',
          textAlign: isAgent ? 'left' : 'right',
        }}>
          {sender} · {timestamp}
        </Typography>
      </Box>
    </motion.div>
  )
}
