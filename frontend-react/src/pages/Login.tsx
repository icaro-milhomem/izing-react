import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  Typography
} from '@mui/material'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useSnackbar } from 'notistack'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { DarkModeToggle } from '@/components/layout/DarkModeToggle'
import { getPostLoginPath, useAuthStore } from '@/store/authStore'
import { resolveBackendError } from '@/api/backendErrors'
import { useAppTheme } from '@/providers/AppThemeProvider'

const schema = z.object({
  email: z.string().trim().min(1, 'Email é obrigatório').email('Deve ser um e-mail válido'),
  password: z.string().min(1, 'Senha é obrigatória')
})

type FormData = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore(s => s.login)
  const { enqueueSnackbar } = useSnackbar()
  const { colors } = useAppTheme()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setError(null)
    try {
      const user = await login(data)
      enqueueSnackbar('Login realizado com sucesso!', { variant: 'success' })
      navigate(getPostLoginPath(user.profile), { replace: true })
    } catch (err) {
      const message = resolveBackendError(err)
      setError(message)
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  return (
    <Box component="main" sx={{
      minHeight: '100dvh',
      display: 'grid',
      gridTemplateRows: 'auto 1fr',
      bgcolor: 'background.paper',
      backgroundImage: theme => `radial-gradient(${theme.palette.divider} 1px, transparent 1px)`,
      backgroundSize: '24px 24px'
    }}>
      <Box sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        px: { xs: 2.5, md: 5 }, py: 2, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper'
      }}>
        <BrandLogo size="md" />
        <DarkModeToggle dense />
      </Box>

      <Box sx={{ display: 'grid', placeItems: 'center', p: { xs: 2, md: 4 } }}>
        <Box sx={{
          width: '100%', maxWidth: 460, p: { xs: 3, sm: 5 }, border: 1, borderColor: 'divider',
          borderTop: '4px solid', borderTopColor: 'primary.main', bgcolor: 'background.paper',
          boxShadow: 2, borderRadius: '12px'
        }}>
          <Typography component="h1" variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
            Entrar no IZING
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Acesse sua área de atendimento.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextField
              fullWidth
              label="Email"
              margin="normal"
              autoComplete="email"
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Mail size={18} strokeWidth={2} color={colors.primary} />
                    </InputAdornment>
                  )
                }
              }}
              {...register('email')}
            />

            <TextField
              fullWidth
              label="Senha"
              type={showPassword ? 'text' : 'password'}
              margin="normal"
              autoComplete="current-password"
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock size={18} strokeWidth={2} color={colors.primary} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(v => !v)} edge="end" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
              {...register('password')}
            />

            <Button
              type="submit"
              fullWidth
              size="large"
              variant="contained"
              disabled={isSubmitting}
              sx={{ mt: 3, minHeight: 48, fontSize: '1rem' }}
            >
              {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Entrar'}
            </Button>
          </Box>

        </Box>
      </Box>
    </Box>
  )
}
