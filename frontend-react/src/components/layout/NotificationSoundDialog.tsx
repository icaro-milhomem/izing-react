import { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton
} from '@mui/material'
import { X } from 'lucide-react'
import { NotificationSoundSettings } from '@/components/layout/NotificationSoundSettings'
import { canUseBrowserNotifications, showBrowserNotification } from '@/utils/notifications'

interface NotificationSoundDialogProps {
  open: boolean
  onClose: () => void
}

export function NotificationSoundDialog({ open, onClose }: NotificationSoundDialogProps) {
  const [testing, setTesting] = useState(false)
  const [feedback, setFeedback] = useState<{ severity: 'info' | 'warning'; text: string }>()

  const testPopup = async () => {
    setTesting(true)
    try {
      if (!canUseBrowserNotifications()) {
        setFeedback({ severity: 'warning', text: 'Este navegador não oferece notificações do sistema nesta página.' })
        return
      }
      const permission = Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission
      if (permission !== 'granted') {
        setFeedback({ severity: 'warning', text: 'Permita notificações do IZING nas configurações deste site.' })
        return
      }
      setFeedback({ severity: 'info', text: 'Minimize o navegador agora. O teste será disparado em 5 segundos.' })
      await new Promise(resolve => window.setTimeout(resolve, 5000))
      const sent = await showBrowserNotification('Teste do IZING', { body: 'Se você viu este aviso, o pop-up do sistema está funcionando.' })
      setFeedback(sent
        ? { severity: 'info', text: 'Teste enviado ao navegador. Se não apareceu, confira as notificações do navegador no sistema e o modo Não perturbe.' }
        : { severity: 'warning', text: 'O navegador recusou o envio da notificação.' })
    } catch {
      setFeedback({ severity: 'warning', text: 'O navegador não conseguiu iniciar o teste.' })
    } finally {
      setTesting(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pr: 1 }}>
        Notificações
        <IconButton size="small" onClick={onClose} aria-label="Fechar">
          <X size={18} />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        <NotificationSoundSettings />
        <Button variant="outlined" onClick={() => void testPopup()} disabled={testing}>
          Testar pop-up do sistema
        </Button>
        {feedback && <Alert severity={feedback.severity} role="status">{feedback.text}</Alert>}
      </DialogContent>
    </Dialog>
  )
}
