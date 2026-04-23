interface KPICardProps {
  title: string
  value: number
  compareValue?: number
  compareLabel?: string
  format: 'number' | 'currency' | 'percent'
}

function formatValue(value: number, format: KPICardProps['format']): string {
  switch (format) {
    case 'currency':
      return value.toLocaleString('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
    case 'percent':
      return value.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%'
    case 'number':
      return value.toLocaleString('nl-NL')
  }
}

export function KPICard({ title, value, compareValue, compareLabel, format }: KPICardProps) {
  const delta = compareValue != null ? value - compareValue : null
  const deltaPct = compareValue != null && compareValue !== 0
    ? ((value - compareValue) / compareValue) * 100
    : null

  const isPositive = delta != null && delta >= 0

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
      <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">{title}</p>
      <p className="text-2xl font-bold text-[#0A1628] mt-1">{formatValue(value, format)}</p>
      {delta != null && deltaPct != null && (
        <div className="mt-2 flex items-center gap-1 text-sm">
          <span className={isPositive ? 'text-green-600' : 'text-red-600'}>
            {isPositive ? '▲' : '▼'} {isPositive ? '+' : ''}{deltaPct.toFixed(1)}%
          </span>
          {compareLabel && (
            <span className="text-gray-400">vs {compareLabel}</span>
          )}
        </div>
      )}
    </div>
  )
}
