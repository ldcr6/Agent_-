import React, { useState } from 'react'
import { Box, Chip, IconButton, TextareaAutosize } from '@mui/material'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions'
import { motion } from 'framer-motion'

export default function QuickReplyBar({ onSend, quickReplies = [] }) {
  const [value, setValue] = useState('')

  const handleSend = () => {
    if (value.trim()) {
      onSend(value)
      setValue('')
    }
  }

  return (
    <Box sx={{
      background: 'rgba(255,255,255,0.04)',
      backdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(255,255,255,0.08)',
      p: 1.5,
    }}>
      {/* Quick replies */}
      <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
        {quickReplies.map((r, i) => (
          <motion.div key={i} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Chip
              label={r}
              size="small"
              onClick={() => onSend(r)}
              sx={{
                bgcolor: 'rgba(108,92,231,0.12)',
                color: '#F0F0FF',
                border: '1px solid rgba(108,92,231,0.25)',
                fontSize: 12,
                '&:hover': { bgcolor: 'rgba(108,92,231,0.25)', borderColor: '#6C5CE7' },
              }}
            />
          </motion.div>
        ))}
      </Box>

      {/* Input row */}
      <Box sx={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 1,
        background: 'rgba(255,255,255,0.04)',
        borderRadius: 4,
        border: '1px solid rgba(255,255,255,0.08)',
        px: 1.5,
        py: 1,
        '&:focus-within': {
          borderColor: '#6C5CE7',
          boxShadow: '0 0 0 3px rgba(108,92,231,0.15)',
        },
      }}>
        <IconButton size="small" sx={{ color: '#9898B0' }}>
          <AttachFileIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <TextareaAutosize
          placeholder="输入消息..."
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
          minRows={1}
          maxRows={4}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            color: '#F0F0FF',
            fontSize: 14,
            fontFamily: 'inherit',
            resize: 'none',
            outline: 'none',
            lineHeight: 1.5,
          }}
        />
        <IconButton size="small" sx={{ color: '#9898B0' }}>
          <EmojiEmotionsIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
          <IconButton
            onClick={handleSend}
            disabled={!value.trim()}
            sx={{
              background: value.trim() ? 'linear-gradient(135deg, #6C5CE7, #00CEC9)' : 'rgba(255,255,255,0.06)',
              color: '#fff',
              width: 36,
              height: 36,
              boxShadow: value.trim() ? '0 0 15px rgba(108,92,231,0.4)' : 'none',
              '&:hover': { boxShadow: '0 0 25px rgba(108,92,231,0.6)' },
              '&.Mui-disabled': { background: 'rgba(255,255,255,0.06)', color: '#9898B0' },
            }}
          >
            <SendRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </motion.div>
      </Box>
    </Box>
  )
}
