import React, { useEffect, useState } from 'react'
import api from '../services/api'
import StatCard from '../components/StatCard'
import IncomeChart from '../components/IncomeChart'
import { formatNumber } from '../utils/files'

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setStats(r.data)).catch(() => {})
  }, [])

  if (!stats) return <div className="text-center py-12 text-gray-500">Loading dashboard...</div>

  const monthlyIncome = Number(stats.monthlyIncome || 0)
  const totalIncome = Number(stats.totalIncome || 0)

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard title="Total Properties" value={stats.totalProperties} />
        <StatCard title="Available" value={stats.availableProperties} color="bg-green-50" />
        <StatCard title="Rented" value={stats.rentedProperties} color="bg-blue-50" />
        <StatCard title="Monthly Income" value={`৳ ${formatNumber(monthlyIncome)}`} color="bg-indigo-50" />
        <StatCard title="Total Income" value={`৳ ${formatNumber(totalIncome)}`} color="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 bg-white rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Monthly Income ({new Date().getFullYear()})</h3>
          <IncomeChart data={stats.monthlyChart || []} />
        </div>
        <div className="p-6 bg-white rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a href="/properties/create" className="block w-full text-center bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition">
              Add Property
            </a>
            <a href="/rent-property" className="block w-full text-center bg-accent text-white px-4 py-2.5 rounded-lg hover:bg-cyan-600 transition">
              Rent Property
            </a>
            <a href="/rent-collection" className="block w-full text-center bg-gray-800 text-white px-4 py-2.5 rounded-lg hover:bg-gray-900 transition">
              Collect Rent
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
