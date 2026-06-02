import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/api/client'

/* ── Gedeelde types ── */

interface WeekMetrics {
  units: number
  revenue: number
}

/* ── Response sub-types ── */

interface DataPoint {
  dimensions: Record<string, unknown>
  metrics: WeekMetrics & { yield: number }
}

interface Period {
  from: string
  to: string
}

interface ComparePeriod extends Period {
  label: string
}

interface Meta {
  filters: { route: string | null; cabin: string | null }
  period: Period
  label: string
  comparePeriods: {
    w1: ComparePeriod
    w2: ComparePeriod
    w3: ComparePeriod
    py: ComparePeriod
  }
  generatedAt: string
}

interface KpiWeek {
  units: number
  revenue: number
  yield: number
  capIndex: number
  weekStart: string
  weekEnd: string
}

interface Kpis {
  currentWeek: KpiWeek
  weekMinus1: KpiWeek
  weekMinus2: KpiWeek
  weekMinus3: KpiWeek
  previousYear: KpiWeek
}

interface WeekTrendPoint {
  weekStart: string
  weekLabel: string
  units: number
  revenue: number
  yield: number
  weekNumber: number
}

interface DayOfWeekEntry {
  dow: number
  dayName: string
  cw: WeekMetrics
  w1: WeekMetrics
  w2: WeekMetrics
  w3: WeekMetrics
  py: WeekMetrics
}

interface ChannelEntry {
  channel: string
  cw: WeekMetrics
  w1: WeekMetrics
  share: number
}

interface RouteEntry {
  route: string
  displayName: string
  cw: WeekMetrics
  w1: WeekMetrics
}

interface PaceEntry {
  month: string
  monthLabel: string
  rev_cy: number
  rev_py_td: number
  rev_py_full: number
  pct: number
}

export interface MoverEntry {
  productId: number
  route: string
  routeDisplay: string
  cabin: string
  depDate: string
  unitsCw: number
  unitsW1: number
  delta: number
  deltaPct: number
  lf: number
  ltd: number
}

/* ── Volledige response ── */

export interface WeeklyPerformanceResponse {
  data: DataPoint[]
  meta: Meta
  kpis: Kpis
  weekTrend: WeekTrendPoint[]
  dayOfWeek: DayOfWeekEntry[]
  channels: ChannelEntry[]
  routes: RouteEntry[]
  pace: PaceEntry[]
  topMovers: MoverEntry[]
  slowMovers: MoverEntry[]
}

/* ── Hook ── */

export function useWeeklyPerformance(filters?: {
  route?: string
  direction?: string
}) {
  const params = new URLSearchParams()
  if (filters?.route) params.set('route', filters.route)
  if (filters?.direction) params.set('direction', filters.direction)
  const queryString = params.toString()
  const path = queryString
    ? `/performance/bookings?${queryString}`
    : '/performance/bookings'

  return useQuery<WeeklyPerformanceResponse>({
    queryKey: ['weekly-performance', filters],
    queryFn: () => apiClient<WeeklyPerformanceResponse>(path),
  })
}
