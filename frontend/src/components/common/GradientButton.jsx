import React from 'react'
import { Button, CircularProgress } from '@mui/material'
import { motion } from 'framer-motion'

export default function GradientButton({
  variant = 'primary',
  loading = false,
  children,
  sx = {},
  ...props
}) {
  const styles = {
    primary: {
      background: 'linear-gradient(135deg, #6C5CE7, #00CEC9, #FD79A8)',
      backgroundSize: '200% 200%',
      animation: 'auroraFlow 4s ease infinite',
      color: '#fff',
      border: 'none',
      boxShadow: '0 0 20px rgba(108,92,231,0.3)',
    },
    secondary: {
      background: 'rgba(255,255,255,0.06)',
      backdropFilter: 'blur(10px)',
      color: '#F0F0FF',
      border: '1px solid rgba(255,255,255,0.12)',
    },
    ghost: {
      background: 'transparent',
      color: '#9898B0',
      border: '1px solid rgba(255,255,255,0.08)',
    },
  }

  const s = styles[variant] || styles.primary

  return (
    <motion.div
      whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(108,92,231,0.5)' }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      style={{ display: 'inline-block' }}
    >
      <Button
        disabled={loading}
        sx={{
          ...s,
          borderRadius: 3,
          px: 3,
          py: 1,
          fontWeight: 600,
          fontSize: 14,
          textTransform: 'none',
          backdropFilter: 'blur(10px)',
          '&:hover': { boxShadow: '0 0 30px rgba(108,92,231,0.5)' },
          ...sx,
        }}
        {...props}
      >
        {loading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : children}
      </Button>
    </motion.div>
  )
}
