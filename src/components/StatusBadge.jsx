import React from 'react'

export default function StatusBadge({ status }) {
  const isAvailable = status === 'Available'
  const isUnpaid = status === 'Unpaid'
  
  let classes = 'bg-indigo-50 text-indigo-700 border border-indigo-200/50'
  let dotClass = 'bg-indigo-500'
  
  if (isAvailable) {
    classes = 'bg-emerald-50 text-emerald-700 border border-emerald-200/50'
    dotClass = 'bg-emerald-500 animate-pulse'
  } else if (isUnpaid) {
    classes = 'bg-rose-50 text-rose-700 border border-rose-200/50'
    dotClass = 'bg-rose-500 animate-pulse'
  }
  
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${classes}`}>
      <span className={`w-1 h-1 rounded-full ${dotClass}`} />
      <span>{status}</span>
    </span>
  )
}
