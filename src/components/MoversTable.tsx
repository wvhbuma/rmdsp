import type { MoverEntry } from '@/api/performance'

interface MoversTableProps {
  data: MoverEntry[]
}

function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
}

export function MoversTable({ data }: MoversTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 text-gray-600 uppercase text-xs tracking-wider">
            <th className="text-left p-3">Route</th>
            <th className="text-left p-3">Cabin</th>
            <th className="text-left p-3">Dep Date</th>
            <th className="text-right p-3">Units CW</th>
            <th className="text-right p-3">Δ vs W-1</th>
            <th className="text-right p-3">LF</th>
            <th className="text-right p-3">LTD</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const isPositive = row.delta >= 0
            return (
              <tr key={row.productId} className="border-b border-gray-100">
                <td className="p-3">{row.routeDisplay}</td>
                <td className="p-3">{row.cabin}</td>
                <td className="p-3">{formatDate(row.depDate)}</td>
                <td className="p-3 text-right font-medium">{row.unitsCw}</td>
                <td className={`p-3 text-right font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {isPositive ? '+' : ''}{row.delta} ({isPositive ? '+' : ''}{row.deltaPct}%)
                </td>
                <td className="p-3 text-right">{row.lf.toFixed(1)}%</td>
                <td className="p-3 text-right">{row.ltd}d</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
