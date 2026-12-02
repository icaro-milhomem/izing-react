import { Box, Typography } from '@mui/material'
import { useBrandTokens } from '@/hooks/useBrandTokens'

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  variant?: 'default' | 'onDark'
}

const sizes = {
  sm: { icon: 30, text: '1.05rem' },
  md: { icon: 38, text: '1.3rem' },
  lg: { icon: 54, text: '1.85rem' }
}

export function BrandLogo({ size = 'md', showText = true, variant = 'default' }: BrandLogoProps) {
  const { brand } = useBrandTokens()
  const dim = sizes[size]
  const onDark = variant === 'onDark'

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        sx={{
          width: dim.icon,
          height: dim.icon,
          borderRadius: '27%',
          flexShrink: 0,
          background: brand.gradient,
          boxShadow: `0 4px 12px ${onDark ? brand.iconShadow : brand.iconShadowSoft}`,
          position: 'relative',
          isolation: 'isolate',
          '&::before, &::after': {
            content: '""',
            position: 'absolute',
            width: '43%',
            height: '32%',
            border: '2px solid white',
            boxSizing: 'border-box',
            animation: 'izing-mark-enter 550ms cubic-bezier(.2,.8,.25,1) both'
          },
          '&::before': { top: '25%', left: '22%', borderRadius: '32% 32% 32% 5%' },
          '&::after': {
            right: '21%',
            bottom: '23%',
            borderRadius: '32% 32% 5% 32%',
            background: brand.primary,
            animationDelay: '100ms'
          },
          '@keyframes izing-mark-enter': {
            from: { opacity: 0, transform: 'translateY(25%) scale(.8)' },
            to: { opacity: 1, transform: 'translateY(0) scale(1)' }
          },
          '@media (prefers-reduced-motion: reduce)': {
            '&::before, &::after': { animation: 'none' }
          }
        }}
        aria-hidden="true"
      />
      {showText && (
        <Typography
          component="span"
          sx={{
            fontSize: dim.text,
            fontWeight: 800,
            letterSpacing: '-0.055em',
            lineHeight: 1,
            color: onDark ? '#fff' : 'text.primary'
          }}
        >
          IZING
        </Typography>
      )}
    </Box>
  )
}
