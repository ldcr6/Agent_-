import React from 'react'
import { Box, Typography, Chip } from '@mui/material'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { motion } from 'framer-motion'

const statusMap = {
  shipped: { label: '已发货', color: '#00CEC9', icon: <LocalShippingIcon sx={{ fontSize: 14 }} /> },
  delivered: { label: '已送达', color: '#00CEC9', icon: <CheckCircleIcon sx={{ fontSize: 14 }} /> },
  completed: { label: '已完成', color: '#00CEC9', icon: <CheckCircleIcon sx={{ fontSize: 14 }} /> },
  pending: { label: '待处理', color: '#FD79A8' },
  processing: { label: '处理中', color: '#6C5CE7' },
}

export default function OrderCard({ order }) {
  const { orderId, status, items, totalPrice, orderDate, shippingDate } = order || {}
  const st = statusMap[status] || statusMap.pending

  return (
    <motion.div whileHover={{ scale: 1.01 }} transition={{ type: 'spring', stiffness: 300, damping: 25 }}>
      <Box sx={{
        p: 2,
        borderRadius: 3,
        background: 'rgba(255,255,255,0.04)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="caption" sx={{ color: '#9898B0' }}>订单号: {orderId || '—'}</Typography>
          <Chip
            icon={st.icon}
            label={st.label}
            size="small"
            sx={{
              height: 22,
              fontSize: 11,
              bgcolor: `${st.color}15`,
              color: st.color,
              border: `1px solid ${st.color}30`,
              '& .MuiChip-icon': { color: st.color },
            }}
          />
        </Box>

        {items && items.map((item, i) => (
          <Box key={i} sx={{
            display: 'flex',
            justifyContent: 'space-between',
            py: 0.5,
            borderBottom: i < items.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
          }}>
            <Typography variant="body2" sx={{ color: '#F0F0FF', flex: 1 }}>{item.name}</Typography>
            <Typography variant="body2" sx={{ color: '#9898B0', mx: 1 }}>x{item.quantity}</Typography>
            <Typography variant="body2" sx={{ color: '#FD79A8', fontWeight: 600 }}>¥{item.price}</Typography>
          </Box>
        ))}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, gap: 0.5 }}>
          <Typography variant="caption" sx={{ color: '#9898B0' }}>合计:</Typography>
          <Typography variant="subtitle2" sx={{ color: '#FD79A8', fontWeight: 700 }}>¥{totalPrice}</Typography>
        </Box>

        {orderDate && (
          <Typography variant="caption" sx={{ color: '#9898B0', display: 'block', mt: 0.5 }}>
            下单: {orderDate}
          </Typography>
        )}
      </Box>
    </motion.div>
  )
}
