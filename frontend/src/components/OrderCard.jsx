import React from 'react'
import { Box, Typography, Chip } from '@mui/material'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'

export default function OrderCard({ order }) {
  const { orderId, product, amount, status, carrier, trackingNo, eta } = order || {}
  const statusMap = {
    shipped: { label: '已发货', color: 'primary', icon: <LocalShippingIcon sx={{ fontSize: 14 }} /> },
    delivered: { label: '已送达', color: 'success', icon: <CheckCircleIcon sx={{ fontSize: 14 }} /> },
    pending: { label: '待发货', color: 'warning' },
    processing: { label: '处理中', color: 'info' },
  }
  const st = statusMap[status] || statusMap.pending

  return (
    <Box sx={{
      p: 2, borderRadius: 2, border: '1px solid #F0F0F0', bgcolor: '#FAFAFA',
      maxWidth: 320, transition: 'all 0.2s',
      '&:hover': { borderColor: '#FF5000', boxShadow: '0 2px 8px rgba(255,80,0,0.12)' },
    }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="caption" sx={{ color: '#999' }}>
          订单号: {orderId || '—'}
        </Typography>
        <Chip label={st.label} color={st.color} size="small" icon={st.icon}
          sx={{ height: 22, fontSize: 11 }} />
      </Box>
      {product && (
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>{product}</Typography>
      )}
      {amount && (
        <Typography variant="body2" sx={{ color: '#FF5000', fontWeight: 600, mb: 1 }}>
          ¥{amount}
        </Typography>
      )}
      {carrier && (
        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', mb: 0.5 }}>
          <LocalShippingIcon sx={{ fontSize: 14, color: '#999' }} />
          <Typography variant="caption" sx={{ color: '#666' }}>{carrier}</Typography>
          {trackingNo && <Typography variant="caption" sx={{ color: '#1890FF' }}>{trackingNo}</Typography>}
        </Box>
      )}
      {eta && (
        <Typography variant="caption" sx={{ color: '#52C41A' }}>预计送达: {eta}</Typography>
      )}
    </Box>
  )
}
