import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import StatCard from '../components/StatCard'
import { useAuth } from '../contexts/AuthContext'
import { 
  Briefcase, 
  Users, 
  Coins, 
  ArrowRight,
  TrendingDown,
  Clock,
  Plus,
  ArrowUpRight
} from 'lucide-react'
import { motion } from 'framer-motion'
import { formatNumber } from '../utils/files'

export default function OfficeDashboard() {
  const { user } = useAuth()
  const role = (user?.role || '').toLowerCase();
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      let projects = []
      let managersCount = 0
      let pendingRequestsCount = 0
      let totalProjectExpenses = 0
      let currentBalance = 0

      try {
        const res = await api.get('/office-projects')
        projects = res.data || []
      } catch (err) {
        console.error('Error fetching office-projects stats:', err.message)
      }

      const role = (user?.role || '').toLowerCase();
      if (role === 'admin' || role === 'admin2') {
        try {
          const res = await api.get('/users/managers')
          managersCount = res.data?.length || 0
        } catch (err) {
          console.error('Error fetching managers stats:', err.message)
        }
      }

      try {
        const res = await api.get('/transaction-requests')
        const requests = res.data || []
        pendingRequestsCount = requests.filter(r => r.status === 'Pending').length
      } catch (err) {
        console.error('Error fetching transaction-requests stats:', err.message)
      }

      try {
        const res = await api.get('/office-transactions/summary')
        totalProjectExpenses = res.data?.totalDebit || 0
        currentBalance = res.data?.currentBalance || 0
      } catch (err) {
        console.error('Error fetching office-transactions stats:', err.message)
      }

      const activeProjects = projects.filter(p => p.status === 'active').length

      setStats({
        projectsCount: projects.length,
        activeProjects,
        managersCount,
        pendingRequestsCount,
        totalProjectExpenses,
        currentBalance
      })
      setLoading(false)
    }
    
    if (user) {
      fetchStats()
    }
  }, [user])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading office stats...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page Title */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Office Management Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Operational summaries, project tracking, and financial approvals.</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Projects" value={stats.projectsCount} icon={<Briefcase size={18} />} color="bg-white" />
        <StatCard title="Active Projects" value={stats.activeProjects} icon={<Clock size={18} />} color="bg-indigo-50" />
        <StatCard title="Project Managers" value={stats.managersCount} icon={<Users size={18} />} color="bg-teal-50" />
        <StatCard 
          title="Pending Requests" 
          value={stats.pendingRequestsCount} 
          icon={<Coins size={18} />} 
          color={stats.pendingRequestsCount > 0 ? "bg-amber-50" : "bg-white"} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Office Expenses Card */}
        <div className="lg:col-span-2 p-6 glass-card rounded-2xl border border-white/20 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-rose-50 rounded-lg text-rose-600">
                  <TrendingDown size={18} />
                </div>
                <h3 className="font-bold text-slate-800 text-base">Office Ledgers & Projects Expense</h3>
              </div>
              <Link
                to="/office-projects"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors"
              >
                <span>View Projects</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 my-6">
              <div className="bg-rose-50/40 border border-rose-100 rounded-2xl p-4 flex flex-col justify-between min-h-[100px]">
                <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wider">Total Project Expenses</span>
                <span className="text-2xl font-extrabold text-rose-700 mt-2">৳ {formatNumber(stats.totalProjectExpenses)}</span>
              </div>
              <div className="bg-emerald-50/40 border border-emerald-100 rounded-2xl p-4 flex flex-col justify-between min-h-[100px]">
                <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Office Running Balance</span>
                <span className="text-2xl font-extrabold text-emerald-700 mt-2">৳ {formatNumber(stats.currentBalance)}</span>
              </div>
            </div>
          </div>
          
          <div className="text-xs text-slate-400 border-t border-slate-100 pt-4">
            * Operational expenses are directly updated upon transaction request approval.
          </div>
        </div>

        {/* Quick Operations */}
        <div className="p-6 glass-card rounded-2xl border border-white/20 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-4">Office Actions</h3>
            <div className="space-y-2.5">
              {role !== 'manager' && (
                <Link 
                  to="/office-projects" 
                  className="flex items-center justify-between w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-3 rounded-xl transition-all text-sm font-medium shadow-sm hover:shadow group"
                >
                  <div className="flex items-center gap-2.5">
                    <Plus size={16} className="text-indigo-500" />
                    <span>Create Project</span>
                  </div>
                  <ArrowRight size={14} className="text-slate-400 transition-transform group-hover:translate-x-1" />
                </Link>
              )}

              {role !== 'manager' && (
                <Link 
                  to="/project-managers" 
                  className="flex items-center justify-between w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-3 rounded-xl transition-all text-sm font-medium shadow-sm hover:shadow group"
                >
                  <div className="flex items-center gap-2.5">
                    <Users size={16} className="text-teal-500" />
                    <span>Add Project Manager</span>
                  </div>
                  <ArrowRight size={14} className="text-slate-400 transition-transform group-hover:translate-x-1" />
                </Link>
              )}

              <Link 
                to="/transaction-requests" 
                className="flex items-center justify-between w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-3 rounded-xl transition-all text-sm font-medium shadow-sm hover:shadow group"
              >
                <div className="flex items-center gap-2.5">
                  <Coins size={16} className="text-amber-500" />
                  <span>Review Claims ({stats.pendingRequestsCount})</span>
                </div>
                <ArrowRight size={14} className="text-slate-400 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
          
          <div className="text-[11px] text-slate-400 text-center mt-4 pt-4 border-t border-slate-100">
            System status: <span className="text-emerald-500 font-semibold">Online</span>
          </div>
        </div>
      </div>
    </div>
  )
}
