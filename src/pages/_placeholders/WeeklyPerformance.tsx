import { useWeeklyPerformance } from '@/api/performance'

export function WeeklyPerformance() {
  const { data, isLoading, error } = useWeeklyPerformance()

  if (isLoading) return <div className="p-6">Loading...</div>
  if (error) return <div className="p-6 text-red-600">Error: {error.message}</div>
  if (!data) return null

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Weekly Performance</h1>
      <pre className="bg-gray-100 p-4 rounded text-xs overflow-auto max-h-[80vh]">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  )
}
