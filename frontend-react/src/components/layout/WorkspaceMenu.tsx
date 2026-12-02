import { Box, Dialog, DialogContent, DialogTitle, IconButton, Typography } from '@mui/material'
import { X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { MenuLucideIcon } from '@/components/icons/menuIcons'
import { DarkModeToggle } from '@/components/layout/DarkModeToggle'
import { getMenuForProfile } from '@/config/navigation'

const groups = [
  { title: 'Atendimento', paths: ['/home', '/atendimento', '/contatos', '/chat-interno', '/painel-atendimentos'] },
  { title: 'Equipe e canais', paths: ['/sessoes', '/usuarios', '/filas', '/etiquetas', '/horario-atendimento', '/empresassuper', '/usuariossuper', '/sessaosuper'] },
  { title: 'Relatórios e automações', paths: ['/relatorios', '/mensagens-rapidas', '/chat-flow', '/auto-resposta', '/campanhas', '/api-service', '/configuracoes'] }
]

export function WorkspaceMenu({ profile, open, onClose }: {
  profile: string | null
  open: boolean
  onClose: () => void
}) {
  const { pathname } = useLocation()
  const items = getMenuForProfile(profile)

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" aria-labelledby="workspace-menu-title">
      <DialogTitle id="workspace-menu-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Áreas de trabalho
        <IconButton onClick={onClose} aria-label="Fechar menu"><X size={21} /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ pb: 3 }}>
        <Box component="nav" aria-label="Áreas de trabalho" sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
          gap: 2.5
        }}>
          {groups.map(group => {
            const links = items.filter(item => group.paths.includes(item.path))
            if (!links.length) return null
            return (
              <Box key={group.title}>
                <Typography component="h2" variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700, mb: 1 }}>
                  {group.title}
                </Typography>
                <Box sx={{ display: 'grid', gap: 0.5 }}>
                  {links.map(item => {
                    const selected = pathname === item.path || pathname.startsWith(`${item.path}/`)
                    return (
                      <Box
                        key={item.path}
                        component={Link}
                        to={item.path}
                        onClick={onClose}
                        aria-current={selected ? 'page' : undefined}
                        sx={{
                          display: 'flex', alignItems: 'center', gap: 1, minHeight: 40, px: 1,
                          borderRadius: '8px', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600,
                          color: selected ? 'primary.main' : 'text.primary',
                          bgcolor: selected ? 'action.selected' : 'transparent',
                          '&:hover': { bgcolor: 'action.hover' }
                        }}
                      >
                        <MenuLucideIcon name={item.icon} size={17} />
                        {item.path === '/home' ? 'Visão geral' : item.title}
                      </Box>
                    )
                  })}
                </Box>
              </Box>
            )
          })}
        </Box>
        <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 2, pt: 1, maxWidth: 220 }}>
          <DarkModeToggle />
        </Box>
      </DialogContent>
    </Dialog>
  )
}
