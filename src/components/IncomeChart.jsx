import React from 'react'

export default function IncomeChart({ data }){
  const chartData = Array.isArray(data) ? data : []
  const months = Array.from({ length: 12 }, (_, i) => ({ month: i+1, total: 0 }))
  chartData.forEach(d => {
    const idx = months.findIndex(m => m.month === d._id)
    if (idx >= 0) months[idx].total = d.total
  })

  const max = Math.max(...months.map(m=>m.total), 1)

  return (
    <div className="w-full bg-gray-50 p-3 rounded">
      <div className="flex items-end h-48 space-x-2">
        {months.map(m => (
          <div key={m.month} className="flex-1 flex flex-col items-center">
            <div className="bg-primary rounded-t" style={{ height: `${(m.total / max) * 100}%`, width: '60%' }} />
            <div className="text-xs text-gray-600 mt-2">{m.month}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
