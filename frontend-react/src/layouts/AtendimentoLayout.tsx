import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Box } from '@mui/material'
import { WorkspaceHeader } from '@/components/layout/WorkspaceHeader'
import { PageLoader } from '@/components/PageLoader'
import { NotificationPermissionBanner } from '@/components/layout/NotificationPermissionBanner'
import { useAuthStore } from '@/store/authStore'

export function AtendimentoLayout() {
  const isContacts = useLocation().pathname === '/atendimento/contatos'
  const profile = useAuthStore(state => state.user?.profile) || localStorage.getItem('profile')

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100dvh', overflow: 'hidden', bgcolor: 'background.default' }}>
      <WorkspaceHeader />
      <NotificationPermissionBanner profile={profile} />
      <Box component="main" sx={{ flex: 1, minHeight: 0, overflow: isContacts ? 'auto' : 'hidden', p: isContacts ? { xs: 2, md: 3 } : 0 }}>
        <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
      </Box>
    </Box>
  )
}
