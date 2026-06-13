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
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-slate-500 mt-1">Real-time highlights of rental operations and office transactions.</p>
      </div>

      {/* Property Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Properties" value={stats.totalProperties} icon={<Building size={18} />} color="bg-white" />
        <StatCard title="Available" value={stats.availableProperties} icon={<CheckCircle2 size={18} />} color="bg-green-50" />
        <StatCard title="Rented" value={stats.rentedProperties} icon={<Clock size={18} />} color="bg-blue-50" />
        <StatCard title="Monthly Income" value={`৳ ${formatNumber(monthlyIncome)}`} icon={<TrendingUp size={18} />} color="bg-indigo-50" />
        <StatCard title="Total Income" value={`৳ ${formatNumber(totalIncome)}`} icon={<Wallet size={18} />} color="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Office Transaction Summary */}
        <div className="p-6 glass-card rounded-2xl border border-white/20 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 rounded-lg text-primary">
                  <Briefcase size={18} />
                </div>
                <h3 className="font-bold text-slate-800 text-base">Office Ledger</h3>
              </div>
              <Link
                to="/office-transactions"
                className="text-xs font-semibold text-primary hover:text-indigo-700 flex items-center gap-1 transition-colors"
              >
                <span>View Ledger</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="space-y-3 mb-6">
              <div className="bg-rose-50/50 border border-rose-100/60 rounded-xl p-3 flex justify-between items-center">
                <div className="text-[10px] text-rose-500 font-bold uppercase tracking-wider flex items-center gap-1">
                  <MinusCircle size={12} />
                  <span>Total Debit</span>
                </div>
                <div className="text-sm font-bold text-rose-700">৳ {formatNumber(officeTotalDebit)}</div>
              </div>

              <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-xl p-3 flex justify-between items-center">
                <div className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-1">
                  <PlusCircle size={12} />
                  <span>Total Credit</span>
                </div>
                <div className="text-sm font-bold text-emerald-700">৳ {formatNumber(officeTotalCredit)}</div>
              </div>

              <div className={`border rounded-xl p-3 flex justify-between items-center ${
                officeNetBalance >= 0 ? 'bg-indigo-50/50 border-indigo-100/60' : 'bg-amber-50/50 border-amber-100/60'
              }`}>
                <div className={`text-[10px] font-bold uppercase tracking-wider ${
                  officeNetBalance >= 0 ? 'text-indigo-600' : 'text-amber-600'
                }`}>
                  Net Balance
                </div>
                <div className={`text-sm font-extrabold ${
                  officeNetBalance >= 0 ? 'text-indigo-700' : 'text-amber-700'
                }`}>
                  {officeNetBalance < 0 ? '− ' : ''}৳ {formatNumber(Math.abs(officeNetBalance))}
                </div>
              </div>
            </div>
          </div>

          {/* Visual Balance Bar */}
          {(officeTotalDebit > 0 || officeTotalCredit > 0) ? (
            <div className="pt-2">
              <div className="flex justify-between text-xs text-slate-500 mb-2">
                <span className="font-medium">Debit vs Credit Ratio</span>
                <span className="font-semibold text-slate-600">
                  {officeTotalDebit > 0 ? Math.round((officeTotalCredit / (officeTotalDebit + officeTotalCredit)) * 100) : 100}% credit
                </span>
              </div>
              <div className="h-2.5 bg-rose-100/70 rounded-full overflow-hidden flex shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${officeTotalDebit + officeTotalCredit > 0
                      ? Math.round((officeTotalCredit / (officeTotalDebit + officeTotalCredit)) * 100)
                      : 0}%`
                  }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-2 font-medium">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400" /> Debit</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Credit</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
              No office ledger logs found.{' '}
              <Link to="/office-transactions" className="text-primary font-semibold hover:underline flex items-center justify-center gap-1 mt-1">
                <span>Record transaction</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>

        {/* Bank Ledger Summary */}
        <div className="p-6 glass-card rounded-2xl border border-white/20 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-violet-50 rounded-lg text-violet-600">
                  <Landmark size={18} />
                </div>
                <h3 className="font-bold text-slate-800 text-base">Bank Ledger</h3>
              </div>
              <Link
                to="/bank-transactions"
                className="text-xs font-semibold text-violet-600 hover:text-violet-700 flex items-center gap-1 transition-colors"
              >
                <span>View Ledger</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="space-y-3 mb-6">
              <div className="bg-rose-50/50 border border-rose-100/60 rounded-xl p-3 flex justify-between items-center">
                <div className="text-[10px] text-rose-500 font-bold uppercase tracking-wider flex items-center gap-1">
                  <MinusCircle size={12} />
                  <span>Withdrawals</span>
                </div>
                <div className="text-sm font-bold text-rose-700">৳ {formatNumber(bankTotalDebit)}</div>
              </div>

              <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-xl p-3 flex justify-between items-center">
                <div className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-1">
                  <PlusCircle size={12} />
                  <span>Deposits</span>
                </div>
                <div className="text-sm font-bold text-emerald-700">৳ {formatNumber(bankTotalCredit)}</div>
              </div>

              <div className={`border rounded-xl p-3 flex justify-between items-center ${
                bankNetBalance >= 0 ? 'bg-violet-50/50 border-violet-100/60' : 'bg-amber-50/50 border-amber-100/60'
              }`}>
                <div className={`text-[10px] font-bold uppercase tracking-wider ${
                  bankNetBalance >= 0 ? 'text-violet-600' : 'text-amber-600'
                }`}>
                  Net Balance
                </div>
                <div className={`text-sm font-extrabold ${
                  bankNetBalance >= 0 ? 'text-violet-700' : 'text-amber-700'
                }`}>
                  {bankNetBalance < 0 ? '− ' : ''}৳ {formatNumber(Math.abs(bankNetBalance))}
                </div>
              </div>
            </div>
          </div>

          {/* Visual Balance Bar */}
          {(bankTotalDebit > 0 || bankTotalCredit > 0) ? (
            <div className="pt-2">
              <div className="flex justify-between text-xs text-slate-500 mb-2">
                <span className="font-medium">Deposit vs Withdrawal Ratio</span>
                <span className="font-semibold text-slate-600">
                  {bankTotalDebit > 0 ? Math.round((bankTotalCredit / (bankTotalDebit + bankTotalCredit)) * 100) : 100}% deposit
                </span>
              </div>
              <div className="h-2.5 bg-rose-100/70 rounded-full overflow-hidden flex shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${bankTotalDebit + bankTotalCredit > 0
                      ? Math.round((bankTotalCredit / (bankTotalDebit + bankTotalCredit)) * 100)
                      : 0}%`
                  }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-2 font-medium">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400" /> Withdraw</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Deposit</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
              No banking transactions found.{' '}
              <Link to="/bank-transactions" className="text-violet-600 font-semibold hover:underline flex items-center justify-center gap-1 mt-1">
                <span>Record transaction</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="p-6 glass-card rounded-2xl border border-white/20 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-4">Quick Operations</h3>
            <div className="space-y-2.5">
              <Link 
                to="/properties/create" 
                className="flex items-center justify-between w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-3 rounded-xl transition-all text-sm font-medium shadow-sm hover:shadow group"
              >
                <div className="flex items-center gap-2.5">
                  <Plus size={16} className="text-indigo-500" />
                  <span>Add Property</span>
                </div>
                <ArrowRight size={14} className="text-slate-400 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link 
                to="/rent-property" 
                className="flex items-center justify-between w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-3 rounded-xl transition-all text-sm font-medium shadow-sm hover:shadow group"
              >
                <div className="flex items-center gap-2.5">
                  <UserCheck size={16} className="text-cyan-500" />
                  <span>Rent Out Property</span>
                </div>
                <ArrowRight size={14} className="text-slate-400 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link 
                to="/rent-collection" 
                className="flex items-center justify-between w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-3 rounded-xl transition-all text-sm font-medium shadow-sm hover:shadow group"
              >
                <div className="flex items-center gap-2.5">
                  <Coins size={16} className="text-emerald-500" />
                  <span>Collect Rent Payment</span>
                </div>
                <ArrowRight size={14} className="text-slate-400 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link 
                to="/office-transactions" 
                className="flex items-center justify-between w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-3 rounded-xl transition-all text-sm font-medium shadow-sm hover:shadow group"
              >
                <div className="flex items-center gap-2.5">
                  <Briefcase size={16} className="text-fuchsia-500" />
                  <span>Record Office Expense</span>
                </div>
                <ArrowRight size={14} className="text-slate-400 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link 
                to="/bank-transactions" 
                className="flex items-center justify-between w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-3 rounded-xl transition-all text-sm font-medium shadow-sm hover:shadow group"
              >
                <div className="flex items-center gap-2.5">
                  <Landmark size={16} className="text-violet-500" />
                  <span>Record Bank Txn</span>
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
