import React from 'react'
import { Box, Chip } from '@mui/material'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import UndoIcon from '@mui/icons-material/Undo'
import SearchIcon from '@mui/icons-material/Search'
import ChatIcon from '@mui/icons-material/Chat'

const quickItems = [
  { label: '查看物流', icon: <LocalShippingIcon sx={{ fontSize: 14 }} /> },
  { label: '申请退货', icon: <UndoIcon sx={{ fontSize: 14 }} /> },
  { label: '查看商品', icon: <SearchIcon sx={{ fontSize: 14 }} /> },
  { label: '联系人工', icon: <ChatIcon sx={{ fontSize: 14 }} /> },
]

export default function QuickReply({ onSelect }) {
  return (
    <Box sx={{
      display: 'flex', gap: 1, flexWrap: 'wrap', px: 2, py: 1,
      borderTop: '1px solid #F0F0F0', bgcolor: '#FAFAFA',
    }}>
      {quickItems.map(item => (
        <Chip
          key={item.label}
          icon={item.icon}
          label={item.label}
          size="small"
          variant="outlined"
          onClick={() => onSelect?.(item.label)}
          sx={{
            borderColor: '#FFDDD0', color: '#FF5000', fontSize: 12,
            '&:hover': { bgcolor: '#FFF0E6', borderColor: '#FF5000' },
          }}
        />
      ))}
    </Box>
  )
}
