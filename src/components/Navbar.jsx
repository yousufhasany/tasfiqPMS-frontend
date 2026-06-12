import React from 'react'

export default function Navbar() {
  const token = localStorage.getItem('token')

  const logout = () => {
    localStorage.removeItem('token')
    // also clear axios auth header
    try { const { setAuthToken } = require('../services/api'); setAuthToken(null) } catch (e) {}
    window.location.href = '/login'
  }

  if (!token) return null

  const link = 'text-sm text-gray-700 hover:text-primary transition-colors'
  const activeLink = `${link} font-medium text-primary`

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-3">
        <div className="text-lg font-bold text-primary">Warehouse Rental</div>
        <div className="flex flex-wrap items-center gap-4">
          <a href="/dashboard" className={link}>Dashboard</a>
          <a href="/properties" className={link}>Properties</a>
          <a href="/properties/create" className={link}>Add Property</a>
          <a href="/rent-property" className={activeLink}>Rent Property</a>
          <a href="/rent-collection" className={link}>Rent Collection</a>
          <a href="/tenants" className={link}>Tenants</a>
          <button onClick={logout} className="text-sm text-red-600 hover:text-red-700">Logout</button>
        </div>
      </div>
    </nav>
  )
}
