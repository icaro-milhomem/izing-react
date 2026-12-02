import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AppBar, Box, Button, Toolbar } from '@mui/material'
import { Grid2X2 } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { WorkspaceMenu } from '@/components/layout/WorkspaceMenu'
import { MenuLucideIcon } from '@/components/icons/menuIcons'
import { UserMenu } from '@/components/layout/UserMenu'
import { NotificationMenu } from '@/components/layout/NotificationMenu'
import { getMenuForProfile } from '@/config/navigation'
import { useAuthStore } from '@/store/authStore'
import { logout as logoutRequest } from '@/api/auth'

export function WorkspaceHeader({ sticky = false }: { sticky?: boolean }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore(state => state.user)
  const logout = useAuthStore(state => state.logout)
  const profile = user?.profile || localStorage.getItem('profile')
  const username = user?.username || localStorage.getItem('username')
  const links = getMenuForProfile(profile).slice(0, 4)
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await logoutRequest(user?.userId || Number(localStorage.getItem('userId')))
    } catch {
      // Clear the local session even if the server is unavailable.
    }
    logout()
    navigate('/login')
  }

  return (
    <AppBar position={sticky ? 'sticky' : 'static'} color="inherit" elevation={0}>
      <Toolbar sx={{ minHeight: { xs: 54, md: 62 }, gap: { xs: 1, md: 2 }, px: { xs: 1.5, md: 3 } }}>
        <Box component={Link} to={links[0].path} aria-label="IZING" sx={{ textDecoration: 'none', display: 'flex' }}>
          <BrandLogo size="sm" />
        </Box>
        <Box component="nav" aria-label="Navegação principal" sx={{ display: { xs: 'none', md: 'flex' }, alignSelf: 'stretch', gap: 0.5 }}>
          {links.map(item => {
            const selected = pathname === item.path || pathname.startsWith(`${item.path}/`)
            return (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                aria-current={selected ? 'page' : undefined}
                startIcon={<MenuLucideIcon name={item.icon} size={16} />}
                sx={{
                  borderRadius: 0, px: 1.25, whiteSpace: 'nowrap',
                  color: selected ? 'primary.main' : 'text.secondary',
                  borderBottom: '2px solid',
                  borderColor: selected ? 'primary.main' : 'transparent'
                }}
              >
                {item.path === '/home' ? 'Visão geral' : item.title}
              </Button>
            )
          })}
        </Box>
        <Button
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          color="inherit"
          startIcon={<Grid2X2 size={17} />}
          onClick={() => setMenuOpen(true)}
          sx={{ minHeight: 36, px: 1.25, whiteSpace: 'nowrap' }}
        >
          Áreas
        </Button>
        <Box sx={{ flex: 1 }} />
        <NotificationMenu />
        <UserMenu username={username} profile={profile} onLogout={handleLogout} />
      </Toolbar>
      <WorkspaceMenu profile={profile} open={menuOpen} onClose={() => setMenuOpen(false)} />
    </AppBar>
  )
}
