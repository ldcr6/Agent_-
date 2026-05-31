import React from 'react'
import { Box, Avatar as MuiAvatar, Badge } from '@mui/material'
import { motion } from 'framer-motion'

const statusColors = {
  online: '#00CEC9',
  busy: '#FD79A8',
  offline: '#9898B0',
}

export default function UserAvatar({ name = '', status = 'online', size = 44, src }) {
  const color = statusColors[status] || statusColors.offline

  return (
    <Box sx={{ position: 'relative', width: size, height: size }}>
      <MuiAvatar
        src={src}
        sx={{
          width: size,
          height: size,
          bgcolor: 'rgba(108,92,231,0.3)',
          color: '#F0F0FF',
          fontSize: size * 0.4,
          fontWeight: 600,
          border: '2px solid rgba(255,255,255,0.1)',
        }}
      >
        {name[0]}
      </MuiAvatar>
      <motion.div
        animate={status === 'online' ? {
          boxShadow: [`0 0 0 0 ${color}99`, `0 0 0 6px ${color}00`],
        } : {}}
        transition={{ duration: 1.5, repeat: Infinity }}
        style={{
          position: 'absolute',
          bottom: 1,
          right: 1,
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: color,
          border: '2px solid #0A0A0F',
        }}
      />
    </Box>
  )
}
