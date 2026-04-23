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
  const sorted = [...data].sort((a, b) => b.cw.units - a.cw.units)
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 10, right: 80, top: 10, bottom: 4, containLabel: true },
    xAxis: { type: 'value' },
    yAxis: {
      type: 'category',
      data: sorted.map((c) => c.channel),
      inverse: true,
    },
    series: [
      {
        type: 'bar',
        data: sorted.map((c) => c.cw.units),
        itemStyle: { color: '#0077FF' },
        barMaxWidth: 24,
        label: {
          show: true,
          position: 'right',
          formatter(params: { dataIndex: number }) {
            const c = sorted[params.dataIndex]
            return `${c.cw.units} (${c.share}%)`
          },
          fontSize: 11,
          color: '#6D6E71',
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
  const filters = route ? { route } : undefined
  const { data, isLoading, error } = useWeeklyPerformance(filters)

  if (isLoading) return <LoadingSkeleton />
  if (error) return <div className="p-6 text-red-600">Error: {error.message}</div>
  if (!data) return null

  const { meta, kpis, weekTrend, dayOfWeek, channels, pace, topMovers, slowMovers } = data

  return (
    <div className="p-6 space-y-6">
      {/* Header + filter */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0A1628]">Weekly Performance</h1>
          <p className="text-gray-500 text-sm">
            {meta.label}: {meta.period.from} → {meta.period.to}
          </p>
        </div>
        <select
          value={route}
          onChange={(e) => setRoute(e.target.value)}
          className="rounded border border-gray-300 px-3 py-1.5 text-sm bg-white"
        >
          <option value="">Alle routes</option>
          <option value="BEMI-PRA">Brussel ⇌ Praag</option>
          <option value="BEMI-PNO">Brussel ⇌ Parijs</option>
          <option value="BEMI-MIL">Brussel ⇌ Milaan</option>
        </select>
      </header>

      {/* KPI cards */}
      <section>
        <div className="grid grid-cols-4 gap-4">
          <KPICard title="Units" value={kpis.currentWeek.units}
            compareValue={kpis.weekMinus1.units} compareLabel="W-1" format="number" />
          <KPICard title="Revenue" value={kpis.currentWeek.revenue}
            compareValue={kpis.weekMinus1.revenue} compareLabel="W-1" format="currency" />
          <KPICard title="Yield" value={kpis.currentWeek.yield}
            compareValue={kpis.weekMinus1.yield} compareLabel="W-1" format="percent" />
          <KPICard title="Cap-Index" value={kpis.currentWeek.capIndex}
            compareValue={kpis.weekMinus1.capIndex} compareLabel="W-1" format="percent" />
        </div>
      </section>

      {/* Week trend + DayOfWeek */}
      <section>
        <div className="grid grid-cols-3 gap-6">
          <div className="bg-white p-4 rounded-lg shadow-sm col-span-1">
            <h3 className="font-semibold mb-2 text-sm text-gray-600">Weekvolume trend</h3>
            <Chart options={weekTrendOptions(weekTrend)} height={180} />
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm col-span-2">
            <h3 className="font-semibold mb-2 text-sm text-gray-600">Bookings per Day of Week</h3>
            <Chart options={dowChartOptions(dayOfWeek)} />
          </div>
        </div>
      </section>

      {/* Channels + Pace */}
      <section>
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-semibold mb-2 text-sm text-gray-600">Channels</h3>
            <Chart options={channelChartOptions(channels)} />
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-semibold mb-2 text-sm text-gray-600">Revenue Pace</h3>
            <Chart options={paceChartOptions(pace)} />
          </div>
        </div>
      </section>

      {/* Movers */}
      <section>
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-semibold mb-2 text-sm text-gray-600">Top Movers</h3>
            <MoversTable data={topMovers} />
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-semibold mb-2 text-sm text-gray-600">Slow Movers</h3>
            <MoversTable data={slowMovers} />
          </div>
        </div>
      </section>
    </div>
  )
}
