import ReactECharts from 'echarts-for-react'

interface ChartProps {
  options: Record<string, unknown>
  height?: number
  className?: string
}

export function Chart({ options, height = 300, className = '' }: ChartProps) {
  return (
    <div className={className}>
      <ReactECharts
        option={options}
        style={{ height: `${height}px`, width: '100%' }}
        notMerge={true}
      />
    </div>
  )
}
