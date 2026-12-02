import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { format, subDays } from 'date-fns'
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  LinearProgress,
  CircularProgress
} from '@mui/material'
import {
  Headphones,
  PhoneOutgoing,
  PhoneIncoming,
  UserPlus,
  Timer,
  Hourglass,
  RefreshCw,
  Calendar,
  ArrowUpRight
} from 'lucide-react'
import { alpha, useTheme, type Theme } from '@mui/material/styles'
import Chart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { listQueues } from '@/api/queues'
import { useApexChartBaseOptions } from '@/utils/chartTheme'
import { useBrandTokens } from '@/hooks/useBrandTokens'
import {
  getStatisticsTicketsChannels,
  getStatisticsTicketsEvolutionByPeriod,
  getStatisticsTicketsEvolutionChannels,
  getStatisticsTicketsPerUsersDetail,
  getStatisticsTicketsQueue,
  getStatisticsTicketsTimes
} from '@/api/statistics'

interface DashTimes {
  qtd_total_atendimentos?: number
  qtd_demanda_ativa?: number
  qtd_demanda_receptiva?: number
  new_contacts?: number
  tma?: number
  tme?: number
}

interface UserPerformance {
  name?: string
  email?: string
  qtd_pendentes?: number
  qtd_em_atendimento?: number
  qtd_resolvidos?: number
  qtd_por_usuario?: number
  tme?: number
  tma?: number
}

interface ChannelEvolutionRow {
  dt_referencia: string
  label: string
  qtd: number
}

function formatMetric(value: unknown, fallback: string | number = 0): string | number {
  if (value == null || value === '') return fallback
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

function formatDurationSeconds(value?: number | null): string {
  if (value == null || !Number.isFinite(Number(value))) return '—'
  const total = Math.round(Number(value))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

function formatTmaMinutes(tma?: number): string | number {
  if (tma == null) return '—'
  const n = Number(tma)
  if (!Number.isFinite(n)) return '—'
  return Math.round(n / 60)
}

function groupChannelEvolution(rows: ChannelEvolutionRow[]) {
  const categories = [...new Set(rows.map(r => r.dt_referencia))].sort()
  const byLabel = new Map<string, Map<string, number>>()
  rows.forEach(row => {
    if (!byLabel.has(row.label)) byLabel.set(row.label, new Map())
    byLabel.get(row.label)!.set(row.dt_referencia, Number(row.qtd))
  })
  const series = [...byLabel.entries()].map(([name, map]) => ({
    name,
    data: categories.map(c => map.get(c) || 0)
  }))
  return { categories, series }
}

function resolvePaletteColor(theme: Theme, color: string) {
  if (color.startsWith('#')) return color
  const [paletteKey, shade = 'main'] = color.split('.') as ['primary' | 'success' | 'info' | 'warning', 'main' | string]
  const palette = theme.palette[paletteKey]
  if (palette && typeof palette === 'object' && 'main' in palette) {
    return (palette as { main: string })[shade as 'main'] || palette.main
  }
  return color
}

function MetricCard({
  label,
  value,
  color,
  icon
}: {
  label: string
  value: string | number
  color: string
  icon: ReactNode
}) {
  const theme = useTheme()
  const display = typeof value === 'number' && Number.isNaN(value) ? '—' : value
  const resolvedColor = resolvePaletteColor(theme, color)

  return (
    <Box sx={{ minWidth: 0, p: { xs: 1.5, md: 2 }, bgcolor: 'background.paper' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'text.secondary' }}>
        <Box sx={{ display: 'flex', color: resolvedColor }}>{icon}</Box>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
      </Box>
      <Typography variant="h4" sx={{ fontWeight: 750, fontVariantNumeric: 'tabular-nums' }}>{display}</Typography>
    </Box>
  )
}

function Distribution({ title, rows }: { title: string; rows: { label: string; qtd: number }[] }) {
  const sorted = rows
    .map(({ label, qtd }) => ({ label, count: Number(qtd) || 0 }))
    .sort((a, b) => b.count - a.count)
  const total = sorted.reduce((sum, row) => sum + row.count, 0)

  return (
    <Box>
      <Typography component="h3" variant="subtitle1" sx={{ mb: 1.5 }}>{title}</Typography>
      {sorted.length === 0 && <Typography variant="body2" color="text.secondary">Sem dados no período</Typography>}
      <Box sx={{ display: 'grid', gap: 1.5, maxHeight: 220, overflowY: 'auto' }}>
        {sorted.map(({ label, count }) => (
          <Box key={label}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 0.5 }}>
              <Typography variant="body2">{label || 'Não informado'}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{count}</Typography>
            </Box>
            <LinearProgress
              aria-label={label || 'Não informado'}
              variant="determinate"
              value={total > 0 ? (count / total) * 100 : 0}
              sx={{ height: 5, borderRadius: '4px' }}
            />
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export function DashboardPage() {
  const { colors } = useBrandTokens()
  const today = format(new Date(), 'yyyy-MM-dd')
  const weekAgo = format(subDays(new Date(), 7), 'yyyy-MM-dd')
  const [startDate, setStartDate] = useState(weekAgo)
  const [endDate, setEndDate] = useState(today)
  const [queuesIds, setQueuesIds] = useState<number[]>([])

  const params = useMemo(
    () => ({ startDate, endDate, queuesIds: queuesIds.length ? queuesIds : undefined }),
    [startDate, endDate, queuesIds]
  )

  const { data: filas = [] } = useQuery({
    queryKey: ['queues'],
    queryFn: async () => (await listQueues()).data
  })

  const { data: times, isLoading: loadingTimes, refetch: refetchTimes } = useQuery({
    queryKey: ['dash-times', params],
    queryFn: async () => {
      const { data } = await getStatisticsTicketsTimes(params)
      return (Array.isArray(data) ? data[0] : data) as DashTimes
    }
  })

  const { data: queueData = [], refetch: refetchQueue } = useQuery({
    queryKey: ['dash-queue', params],
    queryFn: async () => {
      const { data } = await getStatisticsTicketsQueue(params)
      return data as Array<{ label: string; qtd: number }>
    }
  })

  const { data: channelData = [], refetch: refetchChannels } = useQuery({
    queryKey: ['dash-channels', params],
    queryFn: async () => {
      const { data } = await getStatisticsTicketsChannels(params)
      return data as Array<{ label: string; qtd: number }>
    }
  })

  const { data: evolution = [], refetch: refetchEvolution } = useQuery({
    queryKey: ['dash-evolution', params],
    queryFn: async () => {
      const { data } = await getStatisticsTicketsEvolutionByPeriod(params)
      return data as Array<{ dt_referencia: string; qtd: number; label?: string }>
    }
  })

  const { data: channelEvolution = [], refetch: refetchChannelEvolution } = useQuery({
    queryKey: ['dash-evolution-channels', params],
    queryFn: async () => {
      const { data } = await getStatisticsTicketsEvolutionChannels(params)
      return data as ChannelEvolutionRow[]
    }
  })

  const { data: usersDetail = [], refetch: refetchUsers } = useQuery({
    queryKey: ['dash-users-detail', params],
    queryFn: async () => {
      const { data } = await getStatisticsTicketsPerUsersDetail(params)
      return data as UserPerformance[]
    }
  })

  const refreshAll = () => {
    refetchTimes()
    refetchQueue()
    refetchChannels()
    refetchEvolution()
    refetchChannelEvolution()
    refetchUsers()
  }

  const setToday = () => {
    setStartDate(today)
    setEndDate(today)
  }

  const channelEvolutionChart = useMemo(() => groupChannelEvolution(channelEvolution), [channelEvolution])
  const chartBase = useApexChartBaseOptions()

  const lineOptions: ApexOptions = {
    ...chartBase,
    xaxis: { ...chartBase.xaxis, categories: evolution.map(e => e.dt_referencia || e.label || '') },
    stroke: { curve: 'smooth', width: 3 },
    colors: [colors.primary],
    noData: { text: 'Sem dados no período' }
  }
  const channelLineOptions: ApexOptions = {
    ...chartBase,
    xaxis: { ...chartBase.xaxis, categories: channelEvolutionChart.categories },
    stroke: { curve: 'smooth' },
    legend: { ...chartBase.legend, position: 'bottom' }
  }

  const tmaMinutes = formatTmaMinutes(times?.tma)
  const tmeFormatted = formatDurationSeconds(times?.tme)

  return (
    <Box>
      <Box sx={{
        display: 'flex', alignItems: { xs: 'flex-start', sm: 'flex-end' },
        justifyContent: 'space-between', gap: 2, flexWrap: 'wrap',
        mb: 2, p: { xs: 2.5, md: 4 }, borderRadius: '12px',
        color: 'text.primary',
        bgcolor: theme => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.16 : 0.09),
        border: '1px solid',
        borderColor: theme => alpha(theme.palette.primary.main, 0.22)
      }}>
        <Box>
          <Typography component="h1" variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>Visão geral</Typography>
          <Typography variant="body2" color="text.secondary">
            Volume de atendimentos e desempenho da equipe
          </Typography>
        </Box>
        <Button component={Link} to="/atendimento" variant="contained" endIcon={<ArrowUpRight size={17} />}>
          Abrir caixa de entrada
        </Button>
      </Box>

      <Paper variant="outlined" sx={{ mb: 2, borderRadius: '12px', p: 1.5, display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          type="date"
          label="Início"
          size="small"
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Calendar size={16} strokeWidth={2} />
                </InputAdornment>
              )
            }
          }}
          value={startDate}
          onChange={e => setStartDate(e.target.value)}
        />
        <TextField
          type="date"
          label="Fim"
          size="small"
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Calendar size={16} strokeWidth={2} />
                </InputAdornment>
              )
            }
          }}
          value={endDate}
          onChange={e => setEndDate(e.target.value)}
        />
        <Button variant="outlined" onClick={setToday}>Hoje</Button>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Filas</InputLabel>
          <Select multiple label="Filas" value={queuesIds} onChange={e => setQueuesIds(e.target.value as number[])}>
            {filas.map(f => (
              <MenuItem key={f.id} value={f.id}>{f.queue}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button variant="contained" startIcon={<RefreshCw size={18} strokeWidth={2.25} />} onClick={refreshAll}>
          Atualizar
        </Button>
      </Paper>

      {loadingTimes ? (
        <CircularProgress />
      ) : (
        <Paper variant="outlined" sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', xl: 'repeat(6, minmax(0, 1fr))' }, gap: '1px', bgcolor: 'divider', overflow: 'hidden', borderRadius: '12px', mb: 2 }}>
          <MetricCard label="Total Atendimentos" value={formatMetric(times?.qtd_total_atendimentos)} color="primary.main" icon={<Headphones size={20} strokeWidth={2.25} />} />
          <MetricCard label="Iniciados pela equipe" value={formatMetric(times?.qtd_demanda_ativa)} color="success.main" icon={<PhoneOutgoing size={20} strokeWidth={2.25} />} />
          <MetricCard label="Recebidos" value={formatMetric(times?.qtd_demanda_receptiva)} color="info.main" icon={<PhoneIncoming size={20} strokeWidth={2.25} />} />
          <MetricCard label="Novos Contatos" value={formatMetric(times?.new_contacts)} color="warning.main" icon={<UserPlus size={20} strokeWidth={2.25} />} />
          <MetricCard label="Tempo médio de atendimento (min)" value={tmaMinutes} color={colors.primary} icon={<Timer size={20} strokeWidth={2.25} />} />
          <MetricCard label="Tempo médio de espera" value={tmeFormatted} color={colors.accent} icon={<Hourglass size={20} strokeWidth={2.25} />} />
        </Paper>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(240px, 1fr)' }, gap: 2, mb: 3 }}>
        <Card sx={{ minWidth: 0 }}>
          <CardContent>
            <Typography component="h2" variant="h6" sx={{ mb: 1 }}>Atendimentos ao longo do período</Typography>
            <Chart type="area" height={300} options={lineOptions} series={evolution.length ? [{ name: 'Atendimentos', data: evolution.map(e => Number(e.qtd)) }] : []} />
          </CardContent>
        </Card>
        <Card>
          <CardContent sx={{ display: 'grid', gap: 3 }}>
            <Distribution title="Por fila" rows={queueData} />
            <Distribution title="Por canal" rows={channelData} />
          </CardContent>
        </Card>
        <Card sx={{ gridColumn: '1 / -1', minWidth: 0 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Evolução por Canais</Typography>
            <Chart type="area" height={320} options={channelLineOptions} series={channelEvolutionChart.series} />
          </CardContent>
        </Card>
      </Box>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Performance dos Usuários</Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Usuário</TableCell>
                  <TableCell align="center">Pendentes</TableCell>
                  <TableCell align="center">Atendendo</TableCell>
                  <TableCell align="center">Finalizados</TableCell>
                  <TableCell align="center">Total</TableCell>
                  <TableCell align="center">T.M.E</TableCell>
                  <TableCell align="center">T.M.A</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {usersDetail.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{row.name ? `${row.name}${row.email ? ` | ${row.email}` : ''}` : 'Não informado'}</TableCell>
                    <TableCell align="center">{row.qtd_pendentes ?? 0}</TableCell>
                    <TableCell align="center">{row.qtd_em_atendimento ?? 0}</TableCell>
                    <TableCell align="center">{row.qtd_resolvidos ?? 0}</TableCell>
                    <TableCell align="center">{row.qtd_por_usuario ?? 0}</TableCell>
                    <TableCell align="center">{formatDurationSeconds(row.tme)}</TableCell>
                    <TableCell align="center">{formatDurationSeconds(row.tma)}</TableCell>
                  </TableRow>
                ))}
                {!usersDetail.length && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">Sem dados no período</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  )
}
