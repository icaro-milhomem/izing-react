import { Suspense } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Alert, Box, Button } from '@mui/material'
import { PageLoader } from '@/components/PageLoader'
import { WorkspaceHeader } from '@/components/layout/WorkspaceHeader'
import { NotificationPermissionBanner } from '@/components/layout/NotificationPermissionBanner'
import { useAuthStore } from '@/store/authStore'
import { useWhatsappStore } from '@/store/whatsappStore'

export function MainLayout() {
  const profile = useAuthStore(state => state.user?.profile) || localStorage.getItem('profile')
  const channels = useWhatsappStore(state => state.sessions)
  const channelProblem = channels.some(channel =>
    ['PAIRING', 'TIMEOUT', 'DISCONNECTED'].includes(channel.status)
  )
  const qrPending = channels.some(channel => ['qrcode', 'DESTROYED'].includes(channel.status))

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default' }}>
      <WorkspaceHeader sticky />
      <NotificationPermissionBanner profile={profile} />
      {profile === 'admin' && (channelProblem || qrPending) && (
        <Alert
          severity={channelProblem ? 'error' : 'warning'}
          sx={{ borderRadius: 0 }}
          action={<Button component={Link} to="/sessoes" color="inherit" size="small">Ver canais</Button>}
        >
          {channelProblem ? 'Há um canal WhatsApp com problema de conexão.' : 'Há um canal aguardando leitura do QR Code.'}
        </Alert>
      )}
      <Box component="main" sx={{ p: { xs: 2, md: 3, xl: 4 }, width: '100%', maxWidth: 1600, mx: 'auto' }}>
        <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
      </Box>
    </Box>
  )
}
