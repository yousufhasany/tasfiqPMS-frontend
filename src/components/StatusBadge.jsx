import React from 'react'

const styles = {
  Available: 'bg-green-100 text-green-800',
  Rented: 'bg-blue-100 text-blue-800'
}

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
      {status}
    </span>
  )
}
