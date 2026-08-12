import React, { useState, useEffect } from 'react'
import api from '../services/api'
import { 
  TrendingUp, 
  TrendingDown, 
  Coins, 
  Landmark, 
  Scale, 
  Users, 
  Wallet, 
  RefreshCw,
  Calendar,
  DollarSign
} from 'lucide-react'
import { motion } from 'framer-motion'

export default function FinanceDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchStats = async () => {
    try {
      setLoading(true)
      const res = await api.get('/finance/stats')
      setStats(res.data)
      setError(null)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to fetch financial statistics')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } }
  }

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="animate-spin text-indigo-600" size={32} />
          <p className="text-slate-500 font-medium">Loading finance metrics...</p>
        </div>
      </div>
    )
  }

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(val || 0)
  }

  const metricCards = [
    {
      title: "Today's Income",
      value: stats?.todayIncome,
      icon: TrendingUp,
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
      gradient: "from-emerald-500/10 to-teal-500/10"
    },
    {
      title: "Today's Expenses",
      value: stats?.todayExpenses,
      icon: TrendingDown,
      color: "text-rose-600 bg-rose-50 border-rose-100",
      gradient: "from-rose-500/10 to-pink-500/10"
    },
    {
      title: "Monthly Income",
      value: stats?.monthlyIncome,
      icon: TrendingUp,
      color: "text-indigo-600 bg-indigo-50 border-indigo-100",
      gradient: "from-indigo-500/10 to-violet-500/10"
    },
    {
      title: "Monthly Expenses",
      value: stats?.monthlyExpenses,
      icon: TrendingDown,
      color: "text-amber-600 bg-amber-50 border-amber-100",
      gradient: "from-amber-500/10 to-orange-500/10"
    },
    {
      title: "Cash in Hand",
      value: stats?.cashInHand,
      icon: Coins,
      color: "text-sky-600 bg-sky-50 border-sky-100",
      gradient: "from-sky-500/10 to-cyan-500/10"
    },
    {
      title: "Bank Balance",
      value: stats?.bankBalance,
      icon: Landmark,
      color: "text-purple-600 bg-purple-50 border-purple-100",
      gradient: "from-purple-500/10 to-fuchsia-500/10"
    },
    {
      title: "Loan Balance",
      value: stats?.loanBalance,
      icon: Scale,
      color: "text-red-600 bg-red-50 border-red-100",
      gradient: "from-red-500/10 to-rose-500/10"
    },
    {
      title: "Salary Expenses",
      value: stats?.salaryExpenses,
      icon: Users,
      color: "text-blue-600 bg-blue-50 border-blue-100",
      gradient: "from-blue-500/10 to-indigo-500/10"
    },
    {
      title: "Office Balance",
      value: stats?.officeBalance,
      icon: Wallet,
      color: "text-teal-600 bg-teal-50 border-teal-100",
      gradient: "from-teal-500/10 to-emerald-500/10",
      fullWidth: true
    }
  ]

  return (
    <div className="space-y-8 py-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">Finance Dashboard</h1>
          <p className="text-slate-500 mt-1">Real-time overview of office cashbooks, bank positions, and payrolls.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg">
            <Calendar size={14} />
            {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
          <button 
            onClick={fetchStats}
            className="flex items-center gap-2 bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 px-3.5 py-1.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50/80 border border-red-100 p-4 rounded-2xl text-red-600 text-sm flex items-start gap-2.5 shadow-sm">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Stats Cards Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {metricCards.map((card, idx) => {
          const Icon = card.icon
          return (
            <motion.div
              key={idx}
              variants={cardVariants}
              whileHover={{ y: -4 }}
              className={`glass-card border border-white/20 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between min-h-[140px] bg-gradient-to-br ${card.gradient} ${card.fullWidth ? "md:col-span-2 lg:col-span-4" : ""}`}
            >
              <div className="flex justify-between items-start">
                <span className="text-slate-500 font-semibold text-sm tracking-wide">{card.title}</span>
                <div className={`p-2.5 rounded-2xl border ${card.color}`}>
                  <Icon size={20} />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight block">
                  {formatCurrency(card.value)}
                </span>
              </div>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Brief Quick Actions or Details Info */}
      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <div className="glass-card border border-white/20 p-6 rounded-3xl shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <Coins className="text-primary" size={18} />
            Quick Book Keeping Guidelines
          </h3>
          <ul className="text-sm text-slate-600 space-y-2.5 list-disc list-inside">
            <li>Ensure Cash transactions are recorded on the actual date they occurred.</li>
            <li>Double check bank balances after uploading deposits or writing expense claims.</li>
            <li>All salary payments will instantly reflect under office general expenses.</li>
            <li>Admin profiles hold complete audit visibility and modifying credentials.</li>
          </ul>
        </div>
        <div className="glass-card border border-white/20 p-6 rounded-3xl shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <Landmark className="text-primary" size={18} />
            Liquidity Positions
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your office balance is the total cash availability across bank vaults and physical cash in drawer. Maintain balanced cash books to avoid double entry ledger mismatch warnings.
          </p>
          <div className="flex gap-4 pt-2">
            <div className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl p-3.5 text-center">
              <span className="text-xs text-slate-400 font-semibold block uppercase">Cash Share</span>
              <span className="text-lg font-bold text-slate-700 mt-1 block">
                {stats ? Math.round((stats.cashInHand / (stats.officeBalance || 1)) * 100) : 0}%
              </span>
            </div>
            <div className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl p-3.5 text-center">
              <span className="text-xs text-slate-400 font-semibold block uppercase">Bank Share</span>
              <span className="text-lg font-bold text-slate-700 mt-1 block">
                {stats ? Math.round((stats.bankBalance / (stats.officeBalance || 1)) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
