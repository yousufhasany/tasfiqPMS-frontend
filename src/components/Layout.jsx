import React from 'react'
import Navbar from './Navbar'

export default function Layout({ children }){
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100">
      <Navbar />
      <div className="max-w-7xl mx-auto p-6">
        {children}
      </div>
    </div>
  )
}
