import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import StatCard from '../components/StatCard'
import { formatNumber } from '../utils/files'
import { 
  Building, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Wallet, 
  Briefcase, 
  ArrowUpRight, 
  MinusCircle, 
  PlusCircle, 
  ArrowRight,
  Plus,
  UserCheck,
  Coins,
  Landmark
} from 'lucide-react'
import { motion } from 'framer-motion'

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setStats(r.data)).catch(() => {})
  }, [])

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading dashboard stats...</p>
        </div>
      </div>
    )
  }

  const monthlyIncome = Number(stats.monthlyIncome || 0)
  const totalIncome = Number(stats.totalIncome || 0)
  const officeTotalDebit = Number(stats.officeTotalDebit || 0)
  const officeTotalCredit = Number(stats.officeTotalCredit || 0)
  const officeNetBalance = Number(stats.officeNetBalance || 0)
  const bankTotalDebit = Number(stats.bankTotalDebit || 0)
  const bankTotalCredit = Number(stats.bankTotalCredit || 0)
  const bankNetBalance = Number(stats.bankNetBalance || 0)

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Property Management Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Real-time highlights of rental operations and property status.</p>
      </div>

      {/* Property Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Properties" value={stats.totalProperties} icon={<Building size={18} />} color="bg-white" />
        <StatCard title="Available" value={stats.availableProperties} icon={<CheckCircle2 size={18} />} color="bg-green-50" />
        <StatCard title="Rented" value={stats.rentedProperties} icon={<Clock size={18} />} color="bg-blue-50" />
        <StatCard title="Monthly Income" value={`৳ ${formatNumber(monthlyIncome)}`} icon={<TrendingUp size={18} />} color="bg-indigo-50" />
        <StatCard title="Total Income" value={`৳ ${formatNumber(totalIncome)}`} icon={<Wallet size={18} />} color="bg-purple-50" />
      </div>

      {/* Quick Actions (Centered & Premium Grid) */}
      <div className="p-6 glass-card rounded-2xl border border-white/20 shadow-sm">
        <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Building size={18} className="text-indigo-600" />
          <span>Quick Operations</span>
        </h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <Link 
            to="/properties/create" 
            className="flex flex-col justify-between p-5 bg-white hover:bg-indigo-50/25 border border-slate-200 hover:border-indigo-300 rounded-2xl transition-all shadow-sm hover:shadow group min-h-[140px]"
          >
            <div className="p-3 bg-indigo-50 rounded-xl text-indigo-650 w-fit group-hover:scale-110 transition-transform">
              <Plus size={22} className="text-indigo-500" />
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm font-bold text-slate-800">Add Property</div>
              <ArrowRight size={16} className="text-slate-400 group-hover:translate-x-1.5 transition-transform" />
            </div>
          </Link>

          <Link 
            to="/rent-property" 
            className="flex flex-col justify-between p-5 bg-white hover:bg-cyan-50/25 border border-slate-200 hover:border-cyan-300 rounded-2xl transition-all shadow-sm hover:shadow group min-h-[140px]"
          >
            <div className="p-3 bg-cyan-50 rounded-xl text-cyan-650 w-fit group-hover:scale-110 transition-transform">
              <UserCheck size={22} className="text-cyan-500" />
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm font-bold text-slate-800">Rent Out Property</div>
              <ArrowRight size={16} className="text-slate-400 group-hover:translate-x-1.5 transition-transform" />
            </div>
          </Link>

          <Link 
            to="/rent-collection" 
            className="flex flex-col justify-between p-5 bg-white hover:bg-emerald-50/25 border border-slate-200 hover:border-emerald-300 rounded-2xl transition-all shadow-sm hover:shadow group min-h-[140px]"
          >
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-650 w-fit group-hover:scale-110 transition-transform">
              <Coins size={22} className="text-emerald-500" />
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm font-bold text-slate-800">Collect Rent Payment</div>
              <ArrowRight size={16} className="text-slate-400 group-hover:translate-x-1.5 transition-transform" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
