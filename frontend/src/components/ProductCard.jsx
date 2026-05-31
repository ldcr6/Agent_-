import React from 'react'
import { Box, Typography, Button } from '@mui/material'

export default function ProductCard({ product }) {
  const { name, price, image, material, reason } = product || {}
  return (
    <Box sx={{
      display: 'flex', gap: 1.5, p: 1.5, borderRadius: 2,
      border: '1px solid #F0F0F0', bgcolor: '#FAFAFA',
      maxWidth: 320, transition: 'all 0.2s',
      '&:hover': { borderColor: '#FF5000', boxShadow: '0 2px 8px rgba(255,80,0,0.12)' },
    }}>
      <Box sx={{
        width: 80, height: 80, borderRadius: 1.5, overflow: 'hidden',
        bgcolor: '#FFF0E6', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        {image
          ? <img src={image} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <Typography sx={{ fontSize: 32 }}>🧣</Typography>
        }
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, color: '#333', mb: 0.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {name || '丝绸产品'}
        </Typography>
        <Typography variant="caption" sx={{ color: '#999', display: 'block', mb: 0.5 }}>
          {material || '100%桑蚕丝'}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, mb: 0.5 }}>
          <Typography variant="caption" sx={{ color: '#FF5000' }}>¥</Typography>
          <Typography variant="subtitle2" sx={{ color: '#FF5000', fontWeight: 700 }}>{price || '0.00'}</Typography>
        </Box>
        {reason && (
          <Typography variant="caption" sx={{ color: '#52C41A', fontSize: 11 }}>{reason}</Typography>
        )}
      </Box>
    </Box>
  )
}
