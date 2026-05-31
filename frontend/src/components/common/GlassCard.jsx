import React from 'react'
import { Box } from '@mui/material'
import { motion } from 'framer-motion'

const variants = {
  default: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  elevated: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.12)',
  },
  interactive: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  glow: {
    background: 'rgba(108,92,231,0.08)',
    border: '1px solid rgba(108,92,231,0.25)',
  },
}

export default function GlassCard({
  variant = 'default',
  glow = false,
  sx = {},
  children,
  ...props
}) {
  const v = variants[variant] || variants.default

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={variant === 'interactive' ? {
        scale: 1.02,
        background: 'rgba(255,255,255,0.08)',
        borderColor: 'rgba(255,255,255,0.15)',
      } : undefined}
      style={{
        background: v.background,
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        border: v.border,
        borderRadius: 20,
        boxShadow: glow
          ? '0 0 20px rgba(108,92,231,0.3), 0 0 40px rgba(108,92,231,0.1)'
          : '0 4px 24px rgba(0,0,0,0.2)',
        ...sx,
      }}
      {...props}
    >
      {children}
    </motion.div>
  )
}
