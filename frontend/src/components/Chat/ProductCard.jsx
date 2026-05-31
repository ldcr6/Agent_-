import React from 'react'
import { Box, Typography, Chip } from '@mui/material'
import { motion } from 'framer-motion'

export default function ProductCard({ product }) {
  const { title, price, originalPrice, description } = product || {}
  return (
    <motion.div whileHover={{ scale: 1.02, borderColor: 'rgba(108,92,231,0.3)' }} transition={{ type: 'spring', stiffness: 300, damping: 25 }}>
      <Box sx={{
        display: 'flex',
        gap: 1.5,
        p: 1.5,
        borderRadius: 3,
        background: 'rgba(255,255,255,0.04)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.08)',
        mb: 1,
        transition: 'all 0.3s',
        cursor: 'pointer',
      }}>
        <Box sx={{
          width: 70, height: 70, borderRadius: 2,
          background: 'linear-gradient(135deg, rgba(108,92,231,0.2), rgba(0,206,201,0.2))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Typography sx={{ fontSize: 28 }}>🧣</Typography>
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ color: '#F0F0FF', fontWeight: 600, mb: 0.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {title || '丝绸产品'}
          </Typography>
          {description && (
            <Typography variant="caption" sx={{ color: '#9898B0', display: 'block', mb: 0.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {description}
            </Typography>
          )}
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
            <Typography variant="caption" sx={{ color: '#FD79A8' }}>¥</Typography>
            <Typography variant="subtitle2" sx={{ color: '#FD79A8', fontWeight: 700 }}>{price || '0'}</Typography>
            {originalPrice && (
              <Typography variant="caption" sx={{ color: '#9898B0', textDecoration: 'line-through', ml: 0.5 }}>¥{originalPrice}</Typography>
            )}
            <Chip label="推荐" size="small" sx={{ ml: 'auto', height: 18, fontSize: 10, bgcolor: 'rgba(108,92,231,0.2)', color: '#6C5CE7', border: '1px solid rgba(108,92,231,0.3)' }} />
          </Box>
        </Box>
      </Box>
    </motion.div>
  )
}
