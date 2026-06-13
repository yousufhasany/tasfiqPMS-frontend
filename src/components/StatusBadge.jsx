import React from 'react'

export default function StatusBadge({ status }) {
  const isAvailable = status === 'Available'
  
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
      isAvailable
        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50'
        : 'bg-indigo-50 text-indigo-700 border border-indigo-200/50'
    }`}>
      <span className={`w-1 h-1 rounded-full ${isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-indigo-500'}`} />
      <span>{status}</span>
    </span>
  )
}
