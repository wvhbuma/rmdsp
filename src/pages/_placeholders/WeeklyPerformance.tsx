import { useState } from 'react'
import { useWeeklyPerformance } from '@/api/performance'
import type { WeeklyPerformanceResponse } from '@/api/performance'
import { KPICard } from '@/components/KPICard'
import { Chart } from '@/components/Chart'
import { MoversTable } from '@/components/MoversTable'

/* ── Chart option builders ── */

function weekTrendOptions(data: WeeklyPerformanceResponse['weekTrend']) {
  return {
    tooltip: {
      trigger: 'axis',
      formatter(params: Array<{ dataIndex: number }>) {
        const idx = params[0].dataIndex
        const pt = data[idx]
        return `<b>${pt.weekLabel}</b><br/>Revenue: €${pt.revenue.toLocaleString('nl-NL')}<br/>Units: ${pt.units.toLocaleString('nl-NL')}<br/>Yield: ${pt.yield.toFixed(1)}`
      },
    },
    grid: { left: 10, right: 10, top: 10, bottom: 24, containLabel: true },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.weekLabel),
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      show: false,
    },
    series: [
      {
        type: 'line',
        data: data.map((d) => d.revenue),
        smooth: true,
        symbol: 'circle',
        symbolSize: ((_val: number, params: { dataIndex: number }) =>
          params.dataIndex === data.length - 1 ? 10 : 6),
        lineStyle: { color: '#0077FF', width: 3 },
        itemStyle: { color: '#0077FF' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0,119,255,0.15)' },
              { offset: 1, color: 'rgba(0,119,255,0.01)' },
            ],
          },
        },
      },
    ],
  }
}

function dowChartOptions(data: WeeklyPerformanceResponse['dayOfWeek']) {
  const labels = data.map((d) => d.dayName)
  const series = [
    { name: 'CW', color: '#0077FF', key: 'cw' as const },
    { name: 'W-1', color: '#5B9FFF', key: 'w1' as const },
    { name: 'W-2', color: '#A6C8FF', key: 'w2' as const },
    { name: 'W-3', color: '#D6E4FF', key: 'w3' as const },
    { name: 'PY', color: '#6D6E71', key: 'py' as const },
  ]
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 0, textStyle: { fontSize: 11 } },
    grid: { left: 10, right: 10, top: 36, bottom: 4, containLabel: true },
    xAxis: { type: 'category', data: labels },
    yAxis: { type: 'value' },
    series: series.map((s) => ({
      name: s.name,
      type: 'bar',
      data: data.map((d) => d[s.key].units),
      itemStyle: { color: s.color },
      barMaxWidth: 18,
    })),
  }
}

function channelChartOptions(data: WeeklyPerformanceResponse['channels']) {
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: { bottom: 0, textStyle: { fontSize: 11 } },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '45%'],
        data: data.map((c, i) => ({
          name: c.channel,
          value: c.cw.units,
          itemStyle: { color: ['#0077FF', '#5B9FFF', '#A6C8FF', '#C92EC9', '#6D6E71'][i] },
        })),
        label: {
          formatter: '{b}\n{d}%',
          fontSize: 11,
        },
        emphasis: {
          itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.2)' },
        },
      },
    ],
  }
}

function paceChartOptions(data: WeeklyPerformanceResponse['pace']) {
  return {
    tooltip: {
      trigger: 'axis',
      formatter(params: Array<{ seriesName: string; value: number; dataIndex: number }>) {
        const idx = params[0].dataIndex
        const pt = data[idx]
        const pctColor = pt.pct >= 100 ? '#16a34a' : '#dc2626'
        let html = `<b>${pt.monthLabel}</b><br/>`
        for (const p of params) {
          html += `${p.seriesName}: €${p.value.toLocaleString('nl-NL')}<br/>`
        }
        html += `<span style="color:${pctColor};font-weight:bold">CY vs PY-TD: ${pt.pct}%</span>`
        return html
      },
    },
    legend: { top: 0, textStyle: { fontSize: 11 } },
    grid: { left: 10, right: 10, top: 36, bottom: 4, containLabel: true },
    xAxis: { type: 'category', data: data.map((d) => d.monthLabel) },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: (v: number) => `€${(v / 1000).toFixed(0)}k` },
    },
    series: [
      {
        name: 'CY',
        type: 'line',
        data: data.map((d) => d.rev_cy),
        lineStyle: { color: '#0077FF', width: 3 },
        itemStyle: { color: '#0077FF' },
        symbol: 'circle',
        symbolSize: 6,
      },
      {
        name: 'PY to-date',
        type: 'line',
        data: data.map((d) => d.rev_py_td),
        lineStyle: { color: '#C92EC9', type: 'dashed', width: 2 },
        itemStyle: { color: '#C92EC9' },
        symbol: 'diamond',
        symbolSize: 6,
      },
      {
        name: 'PY full',
        type: 'line',
        data: data.map((d) => d.rev_py_full),
        lineStyle: { color: '#6D6E71', width: 1.5 },
        itemStyle: { color: '#6D6E71' },
        symbol: 'none',
      },
    ],
  }
}

function routeChartOptions(data: WeeklyPerformanceResponse['routes']) {
  const sorted = [...data].sort((a, b) => b.cw.units - a.cw.units)
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 0, textStyle: { fontSize: 11 } },
    grid: { left: 10, right: 10, top: 36, bottom: 4, containLabel: true },
    xAxis: { type: 'value' },
    yAxis: {
      type: 'category',
      data: sorted.map((r) => r.displayName),
      inverse: true,
    },
    series: [
      {
        name: 'CW',
        type: 'bar',
        data: sorted.map((r) => r.cw.units),
        itemStyle: { color: '#0077FF' },
        barMaxWidth: 20,
      },
      {
        name: 'W-1',
        type: 'bar',
        data: sorted.map((r) => r.w1.units),
        itemStyle: { color: '#5B9FFF' },
        barMaxWidth: 20,
      },
    ],
  }
}

/* ── Loading skeleton ── */

function LoadingSkeleton() {
  return (
    <div className="p-6 space-y-4">
      <div className="h-8 bg-gray-200 rounded animate-pulse w-1/3" />
      <div className="grid grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-gray-200 rounded animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="h-48 bg-gray-200 rounded animate-pulse" />
        <div className="h-48 bg-gray-200 rounded animate-pulse col-span-2" />
      </div>
    </div>
  )
}

/* ── Page ── */

export function WeeklyPerformance() {
  const [route, setRoute] = useState('')
  const [direction, setDirection] = useState('')
  const [period, setPeriod] = useState('cw')
  const filters = (route || direction)
    ? { ...(route && { route }), ...(direction && { direction }) }
    : undefined
  const { data, isLoading, error } = useWeeklyPerformance(filters)

  if (isLoading) return <LoadingSkeleton />
  if (error) return <div className="p-6 text-red-600">Error: {error.message}</div>
  if (!data) return null

  const { meta, kpis, weekTrend, dayOfWeek, channels, routes: allRoutes, pace, topMovers: allTopMovers, slowMovers: allSlowMovers } = data

  // Client-side route filter op secties die route-info bevatten
  const matchesRoute = (routeCode: string) =>
    !route || routeCode.includes(route)

  const filteredRoutes = allRoutes.filter((r) => matchesRoute(r.route))
  const filteredTopMovers = allTopMovers.filter((m) => matchesRoute(m.route))
  const filteredSlowMovers = allSlowMovers.filter((m) => matchesRoute(m.route))

  // Welke week tonen we als "hoofd" op basis van period-picker?
  const primaryKpi = period === 'w1' ? kpis.weekMinus1
    : period === '14d' ? {
        units: kpis.currentWeek.units + kpis.weekMinus1.units,
        revenue: kpis.currentWeek.revenue + kpis.weekMinus1.revenue,
        yield: (kpis.currentWeek.yield + kpis.weekMinus1.yield) / 2,
        capIndex: (kpis.currentWeek.capIndex + kpis.weekMinus1.capIndex) / 2,
        weekStart: kpis.weekMinus1.weekStart,
        weekEnd: kpis.currentWeek.weekEnd,
      }
    : kpis.currentWeek // 'cw' en 'month' tonen allebei CW

  const compareKpi = period === 'w1' ? kpis.weekMinus2 : kpis.weekMinus1
  const compareLabel = period === 'w1' ? 'W-2' : 'W-1'

  const periodLabel = period === 'w1' ? 'W-1'
    : period === '14d' ? 'CW + W-1'
    : period === 'month' ? 'MTD'
    : meta.label

  const periodRange = period === 'w1'
    ? `${kpis.weekMinus1.weekStart} → ${kpis.weekMinus1.weekEnd}`
    : period === '14d'
      ? `${kpis.weekMinus1.weekStart} → ${kpis.currentWeek.weekEnd}`
      : `${meta.period.from} → ${meta.period.to}`

  return (
    <div className="p-6 space-y-6">
      {/* Header + filters + period picker */}
      <header className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#0A1628]">Weekly Performance</h1>
            <p className="text-gray-500 text-sm">
              {periodLabel}: {periodRange}
            </p>
          </div>
          <div className="flex gap-3">
            <select
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              className="rounded border border-gray-300 px-3 py-1.5 text-sm bg-white"
            >
              <option value="">Alle routes</option>
              <option value="PRA">Praag</option>
              <option value="PNO">Parijs</option>
              <option value="MIL">Milaan</option>
            </select>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="rounded border border-gray-300 px-3 py-1.5 text-sm bg-white"
            >
              <option value="">Beide richtingen</option>
              <option value="outbound">Heen (BE→XXX)</option>
              <option value="inbound">Terug (XXX→BE)</option>
            </select>
          </div>
        </div>
        <div className="flex gap-1">
          {([
            { key: 'cw', label: 'Deze week' },
            { key: 'w1', label: 'Vorige week' },
            { key: '14d', label: 'Laatste 14 dagen' },
            { key: 'month', label: 'Deze maand' },
            { key: 'custom', label: 'Custom' },
          ] as const).map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              disabled={p.key === 'custom'}
              className={`px-3 py-1 rounded-full text-sm font-medium border transition-colors ${
                period === p.key
                  ? 'bg-[#0077FF] text-white border-[#0077FF]'
                  : p.key === 'custom'
                    ? 'bg-white text-gray-400 border-gray-200 cursor-not-allowed'
                    : 'bg-white text-[#0077FF] border-[#0077FF] hover:bg-blue-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </header>

      {/* KPI cards */}
      <section>
        <div className="grid grid-cols-4 gap-4">
          <KPICard title="Units" value={primaryKpi.units}
            compareValue={compareKpi.units} compareLabel={compareLabel} format="number" />
          <KPICard title="Revenue" value={primaryKpi.revenue}
            compareValue={compareKpi.revenue} compareLabel={compareLabel} format="currency" />
          <KPICard title="Yield" value={primaryKpi.yield}
            compareValue={compareKpi.yield} compareLabel={compareLabel} format="percent" />
          <KPICard title="Avg/day" value={Math.round(primaryKpi.units / (period === '14d' ? 14 : 7))}
            compareValue={Math.round(compareKpi.units / 7)} compareLabel={compareLabel} format="number" />
        </div>
      </section>

      {/* Week trend (full width) */}
      <section>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <h3 className="font-semibold mb-2 text-sm text-gray-600">Weekvolume trend</h3>
          <Chart options={weekTrendOptions(weekTrend)} height={180} />
        </div>
      </section>

      {/* Day of Week (full width) */}
      <section>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <h3 className="font-semibold mb-2 text-sm text-gray-600">Bookings per Day of Week</h3>
          <Chart options={dowChartOptions(dayOfWeek)} />
        </div>
      </section>

      {/* Channels + Per-bestemming */}
      <section>
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-semibold mb-2 text-sm text-gray-600">Channels</h3>
            <Chart options={channelChartOptions(channels)} />
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-semibold mb-2 text-sm text-gray-600">Per bestemming</h3>
            <Chart options={routeChartOptions(filteredRoutes)} />
          </div>
        </div>
      </section>

      {/* Movers */}
      <section>
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-semibold mb-2 text-sm text-gray-600">Top Movers</h3>
            <MoversTable data={filteredTopMovers} />
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-semibold mb-2 text-sm text-gray-600">Slow Movers</h3>
            <MoversTable data={filteredSlowMovers} />
          </div>
        </div>
      </section>

      {/* Revenue Pace (full width) */}
      <section>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <h3 className="font-semibold mb-2 text-sm text-gray-600">Revenue Pace</h3>
          <Chart options={paceChartOptions(pace)} />
        </div>
      </section>
    </div>
  )
}
