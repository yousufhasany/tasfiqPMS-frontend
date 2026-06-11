import React from 'react'

export default function StatCard({ title, value, icon, color='bg-white' }){
  return (
    <div className={`p-4 rounded shadow ${color}`}>
      <div className="flex items-center">
        <div className="flex-1">
          <div className="text-sm text-gray-500">{title}</div>
          <div className="text-2xl font-bold">{value}</div>
        </div>
        {icon && <div className="ml-4 text-3xl">{icon}</div>}
      </div>
    </div>
  )
}
