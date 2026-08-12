import React, { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import { formatNumber } from '../utils/files'
import { useAuth } from '../contexts/AuthContext'
import { 
  Coins, 
  Plus, 
  Check, 
  AlertCircle, 
  X,
  DollarSign,
  Calendar,
  FileText,
  User,
  ArrowUpRight,
  ArrowDownRight,
  Briefcase,
  Pencil,
  Trash2,
  History
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const CASH_EMPTY_FORM = { amount: '', date: '', description: '', type: 'inflow' }
const LOAN_EMPTY_FORM = { lenderName: '', amount: '', date: '', description: '' }

export default function FundSources() {
  const { user } = useAuth()
  const isAdmin = user?.role?.toLowerCase() === 'admin' || user?.role?.toLowerCase() === 'admin2'
  const isManager = user?.role?.toLowerCase() === 'manager'
  const isFinanceManager = user?.role?.toLowerCase() === 'finance_manager'

  const [activeTab, setActiveTab] = useState('cash') // 'cash' | 'loans'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Cash State
  const [cashTxns, setCashTxns] = useState([])
  const [cashBalance, setCashBalance] = useState(0)
  const [cashForm, setCashForm] = useState({ ...CASH_EMPTY_FORM, date: new Date().toISOString().split('T')[0] })
  const [cashLoading, setCashLoading] = useState(true)
  const [editingCashId, setEditingCashId] = useState(null)

  // Loan State
  const [loans, setLoans] = useState([])
  const [totalLoanAmount, setTotalLoanAmount] = useState(0)
  const [remainingLoanBalance, setRemainingLoanBalance] = useState(0)
  const [totalRemainingBalance, setTotalRemainingBalance] = useState(0)
  const [totalPaidAmount, setTotalPaidAmount] = useState(0)
  const [loanForm, setLoanForm] = useState({ ...LOAN_EMPTY_FORM, date: new Date().toISOString().split('T')[0] })
  const [loanLoading, setLoanLoading] = useState(true)
  const [editingLoanId, setEditingLoanId] = useState(null)

  // Repayment State
  const [repayModalOpen, setRepayModalOpen] = useState(false)
  const [selectedRepayLoan, setSelectedRepayLoan] = useState(null)
  const [repayForm, setRepayForm] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'Cash',
    notes: ''
  })
  const [expandedLoanId, setExpandedLoanId] = useState(null)

  const [showForm, setShowForm] = useState(false)

  // Fetch Cash Transactions
  const loadCashData = useCallback(async () => {
    setCashLoading(true)
    try {
      const res = await api.get('/fund-sources/cash')
      setCashTxns(res.data?.transactions || [])
      setCashBalance(res.data?.currentBalance || 0)
    } catch (err) {
      console.error(err)
    } finally {
      setCashLoading(false)
    }
  }, [])

  // Fetch Loans
  const loadLoanData = useCallback(async () => {
    setLoanLoading(true)
    try {
      const res = await api.get('/fund-sources/loans')
      setLoans(res.data?.loans || [])
      setTotalLoanAmount(res.data?.totalLoanAmount || 0)
      setRemainingLoanBalance(res.data?.remainingLoanBalance || 0)
      setTotalRemainingBalance(res.data?.totalRemainingBalance || 0)
      setTotalPaidAmount(res.data?.totalPaidAmount || 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoanLoading(false)
    }
  }, [])

  useEffect(() => {
    if (activeTab === 'cash') {
      loadCashData()
    } else {
      loadLoanData()
    }
    setShowForm(false)
    setEditingCashId(null)
    setEditingLoanId(null)
    setError(null)
  }, [activeTab, loadCashData, loadLoanData])

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => setSuccess(null), 3000)
      return () => clearTimeout(t)
    }
  }, [success])

  const handleCashSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (editingCashId) {
        await api.put(`/fund-sources/cash/${editingCashId}`, {
          ...cashForm,
          amount: Number(cashForm.amount)
        })
        setSuccess('Cash transaction updated successfully')
        setEditingCashId(null)
      } else {
        await api.post('/fund-sources/cash', {
          ...cashForm,
          amount: Number(cashForm.amount)
        })
        setSuccess('Cash transaction logged successfully')
      }
      setCashForm({ ...CASH_EMPTY_FORM, date: new Date().toISOString().split('T')[0] })
      setShowForm(false)
      await loadCashData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to record transaction')
    } finally {
      setLoading(false)
    }
  }

  const handleLoanSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (editingLoanId) {
        await api.put(`/fund-sources/loans/${editingLoanId}`, {
          ...loanForm,
          amount: Number(loanForm.amount)
        })
        setSuccess('Loan updated successfully')
        setEditingLoanId(null)
      } else {
        await api.post('/fund-sources/loans', {
          ...loanForm,
          amount: Number(loanForm.amount)
        })
        setSuccess('Loan recorded successfully')
      }
      setLoanForm({ ...LOAN_EMPTY_FORM, date: new Date().toISOString().split('T')[0] })
      setShowForm(false)
      await loadLoanData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to record loan')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleLoan = async (loanId) => {
    setLoading(true)
    try {
      await api.put(`/fund-sources/loans/${loanId}/status`)
      setSuccess('Loan status updated')
      await loadLoanData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to toggle loan status')
    } finally {
      setLoading(false)
    }
  }

  const handleRepaySubmit = async (e) => {
    e.preventDefault()
    if (!selectedRepayLoan) return
    setLoading(true)
    setError(null)

    const amount = Number(repayForm.amount)
    if (amount > selectedRepayLoan.remainingBalance) {
      setError(`Repayment amount cannot exceed the remaining balance of ৳${formatNumber(selectedRepayLoan.remainingBalance)}`)
      setLoading(false)
      return
    }

    try {
      await api.post(`/fund-sources/loans/${selectedRepayLoan._id}/repay`, {
        amount,
        date: repayForm.date,
        paymentMethod: repayForm.paymentMethod,
        notes: repayForm.notes
      })
      setSuccess('Repayment recorded successfully')
      setRepayModalOpen(false)
      setRepayForm({
        amount: '',
        date: new Date().toISOString().split('T')[0],
        paymentMethod: 'Cash',
        notes: ''
      })
      setSelectedRepayLoan(null)
      await loadLoanData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to record repayment')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCash = async (id) => {
    if (!window.confirm('Are you sure you want to delete this cash transaction?')) return
    setLoading(true)
    setError(null)
    try {
      await api.delete(`/fund-sources/cash/${id}`)
      setSuccess('Cash transaction deleted successfully')
      await loadCashData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete transaction')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteLoan = async (id) => {
    if (!window.confirm('Are you sure you want to delete this loan? This will delete all associated loan records.')) return
    setLoading(true)
    setError(null)
    try {
      await api.delete(`/fund-sources/loans/${id}`)
      setSuccess('Loan deleted successfully')
      await loadLoanData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete loan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Coins className="text-emerald-600" size={24} />
            <span>Fund Sources Manager</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Oversee company cash flows and borrow-pools. Select money sources for development projects.
          </p>
        </div>
        
        {(isAdmin || isManager || isFinanceManager) && (
          <button
            onClick={() => {
              if (showForm) {
                setCashForm({ ...CASH_EMPTY_FORM, date: new Date().toISOString().split('T')[0] })
                setLoanForm({ ...LOAN_EMPTY_FORM, date: new Date().toISOString().split('T')[0] })
                setEditingCashId(null)
                setEditingLoanId(null)
              }
              setShowForm(v => !v)
              setError(null)
            }}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-2 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all text-sm font-medium shadow-md shadow-emerald-100"
          >
            {showForm ? (
              <>
                <X size={15} />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Plus size={15} />
                <span>Log {activeTab === 'cash' ? 'Cash Flow' : 'New Loan'}</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b text-sm font-semibold text-slate-500 border-slate-200">
        <button
          onClick={() => setActiveTab('cash')}
          className={`py-3 px-6 border-b-2 transition ${
            activeTab === 'cash' ? 'border-emerald-600 text-emerald-600 font-bold' : 'border-transparent hover:text-slate-700'
          }`}
        >
          Cash in Hand
        </button>
        <button
          onClick={() => setActiveTab('loans')}
          className={`py-3 px-6 border-b-2 transition ${
            activeTab === 'loans' ? 'border-emerald-600 text-emerald-600 font-bold' : 'border-transparent hover:text-slate-700'
          }`}
        >
          Loans & Borrowed Funds
        </button>
      </div>

      {/* Stats Cards */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${activeTab === 'cash' ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-4`}>
        {activeTab === 'cash' ? (
          <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between bg-white/50">
            <div>
              <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Available Cash in Hand</div>
              <div className="text-2xl font-extrabold text-emerald-600">৳ {formatNumber(cashBalance)}</div>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <DollarSign size={20} />
            </div>
          </div>
        ) : (
          <>
            <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between bg-white/50">
              <div>
                <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Total Loan Principal</div>
                <div className="text-2xl font-extrabold text-slate-800">৳ {formatNumber(totalLoanAmount)}</div>
              </div>
              <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
                <Coins size={20} />
              </div>
            </div>

            <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between bg-white/50">
              <div>
                <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Total Repaid</div>
                <div className="text-2xl font-extrabold text-emerald-600">৳ {formatNumber(totalPaidAmount)}</div>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <Check size={20} />
              </div>
            </div>

            <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between bg-white/50">
              <div>
                <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Remaining Debt</div>
                <div className="text-2xl font-extrabold text-amber-600">৳ {formatNumber(totalRemainingBalance)}</div>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                <DollarSign size={20} />
              </div>
            </div>

            <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between bg-white/50">
              <div>
                <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Available for Projects</div>
                <div className="text-2xl font-extrabold text-teal-600">৳ {formatNumber(remainingLoanBalance)}</div>
              </div>
              <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
                <Briefcase size={20} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Alerts */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-sm flex items-center justify-between shadow-sm"
          >
            <span className="flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </span>
            <button onClick={() => setError(null)} className="text-rose-400 hover:text-rose-600">✕</button>
          </motion.div>
        )}
        {success && (
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-sm flex items-center gap-2 shadow-sm"
          >
            <Check size={16} className="text-emerald-500" />
            <span>{success}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Forms Drawer */}
      {showForm && (isAdmin || isManager || isFinanceManager) && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card border border-white/20 shadow-md p-6 rounded-2xl bg-white"
        >
          {activeTab === 'cash' ? (
            // Cash Form
            <form onSubmit={handleCashSubmit} className="space-y-4">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                {editingCashId ? 'Edit Cash Flow' : 'Log Cash Flow'}
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Type</label>
                  <select
                    value={cashForm.type}
                    onChange={e => setCashForm({ ...cashForm, type: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                  >
                    <option value="inflow">Inflow (Deposit)</option>
                    <option value="outflow">Outflow (Expense)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Amount (৳)</label>
                  <input
                    type="number" min="1" required placeholder="0.00"
                    value={cashForm.amount}
                    onChange={e => setCashForm({ ...cashForm, amount: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Date</label>
                  <input
                    type="date" required
                    value={cashForm.date}
                    onChange={e => setCashForm({ ...cashForm, date: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 font-medium">Description</label>
                  <input
                    type="text" required placeholder="e.g. Cash infusion from partner"
                    value={cashForm.description}
                    onChange={e => setCashForm({ ...cashForm, description: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="submit" disabled={loading} className="bg-emerald-600 text-white px-5 py-2 rounded-xl hover:bg-emerald-700 text-sm font-semibold shadow">
                  {loading ? 'Recording...' : editingCashId ? 'Update Flow' : 'Record Flow'}
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setCashForm({ ...CASH_EMPTY_FORM, date: new Date().toISOString().split('T')[0] })
                    setEditingCashId(null)
                    setShowForm(false)
                  }} 
                  className="bg-slate-100 text-slate-600 px-5 py-2 rounded-xl hover:bg-slate-200 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            // Loan Form
            <form onSubmit={handleLoanSubmit} className="space-y-4">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                {editingLoanId ? 'Edit Borrowed Loan' : 'Record Borrowed Loan'}
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Lender Name</label>
                  <input
                    type="text" required placeholder="e.g. Trust Bank Ltd."
                    value={loanForm.lenderName}
                    onChange={e => setLoanForm({ ...loanForm, lenderName: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Borrowed Amount (৳)</label>
                  <input
                    type="number" min="1" required placeholder="0.00"
                    value={loanForm.amount}
                    onChange={e => setLoanForm({ ...loanForm, amount: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Date</label>
                  <input
                    type="date" required
                    value={loanForm.date}
                    onChange={e => setLoanForm({ ...loanForm, date: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Loan Description</label>
                  <input
                    type="text" required placeholder="Remarks, Interest rate details..."
                    value={loanForm.description}
                    onChange={e => setLoanForm({ ...loanForm, description: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="submit" disabled={loading} className="bg-emerald-600 text-white px-5 py-2 rounded-xl hover:bg-emerald-700 text-sm font-semibold shadow">
                  {loading ? 'Recording...' : editingLoanId ? 'Update Loan' : 'Record Loan'}
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setLoanForm({ ...LOAN_EMPTY_FORM, date: new Date().toISOString().split('T')[0] })
                    setEditingLoanId(null)
                    setShowForm(false)
                  }} 
                  className="bg-slate-100 text-slate-600 px-5 py-2 rounded-xl hover:bg-slate-200 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </motion.div>
      )}

      {/* Listings Card */}
      <div className="glass-card border border-white/20 shadow-sm rounded-2xl overflow-hidden bg-white/40">
        {activeTab === 'cash' ? (
          // Cash Transactions list
          <>
            <div className="px-6 py-4 border-b border-slate-100 bg-white/60 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-base">Cash Statement History</h3>
              <span className="text-xs text-slate-400">Total {cashTxns.length} entry/entries</span>
            </div>
            
            {cashLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : cashTxns.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <Coins size={32} className="mx-auto stroke-1 opacity-60 mb-2 text-slate-300" />
                <p className="text-sm">No cash records found.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-6">Date</th>
                      <th className="py-3 px-6">Description</th>
                      <th className="py-3 px-6">Type</th>
                      <th className="py-3 px-6 text-right">Amount</th>
                      {isAdmin && <th className="py-3 px-6 text-center w-28">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {cashTxns.map((tx) => (
                      <tr key={tx._id} className="hover:bg-white/45">
                        <td className="py-3.5 px-6 whitespace-nowrap text-slate-600 font-medium">
                          {new Date(tx.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                        </td>
                        <td className="py-3.5 px-6 text-slate-700 font-medium">
                          {tx.description}
                        </td>
                        <td className="py-3.5 px-6 whitespace-nowrap">
                          {tx.type === 'inflow' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-700 border border-emerald-250 px-2 py-0.5 rounded-full">
                              <ArrowUpRight size={10} /> Inflow
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase bg-rose-50 text-rose-700 border border-rose-250 px-2 py-0.5 rounded-full">
                              <ArrowDownRight size={10} /> Outflow
                            </span>
                          )}
                        </td>
                        <td className={`py-3.5 px-6 text-right font-bold whitespace-nowrap text-base ${tx.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {tx.amount >= 0 ? '+' : '−'} ৳ {formatNumber(Math.abs(tx.amount))}
                        </td>
                        {isAdmin && (
                          <td className="py-3.5 px-6 whitespace-nowrap text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingCashId(tx._id)
                                  setCashForm({
                                    amount: Math.abs(tx.amount).toString(),
                                    date: new Date(tx.date).toISOString().split('T')[0],
                                    description: tx.description,
                                    type: tx.type
                                  })
                                  setShowForm(true)
                                  window.scrollTo({ top: 0, behavior: 'smooth' })
                                }}
                                className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 rounded-lg transition"
                                title="Edit Transaction"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteCash(tx._id)}
                                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                                title="Delete Transaction"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          // Loans list
          <>
            <div className="px-6 py-4 border-b border-slate-100 bg-white/60 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-base">Loan Ledger Accounts</h3>
              <span className="text-xs text-slate-400">Total {loans.length} borrow-pools</span>
            </div>

            {loanLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : loans.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <Coins size={32} className="mx-auto stroke-1 opacity-60 mb-2 text-slate-350" />
                <p className="text-sm">No borrowings registered.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-6">Lender Name</th>
                      <th className="py-3 px-6">Date</th>
                      <th className="py-3 px-6">Description</th>
                      <th className="py-3 px-6">Status</th>
                      <th className="py-3 px-6 text-right">Loan Amount</th>
                      <th className="py-3 px-6 text-right">Total Paid</th>
                      <th className="py-3 px-6 text-right">Remaining Balance</th>
                      <th className="py-3 px-6 text-right">Available for Projects</th>
                      {isAdmin && <th className="py-3 px-6 text-center w-52">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loans.map((loan) => (
                      <React.Fragment key={loan._id}>
                        <tr className="hover:bg-white/45">
                          <td className="py-3.5 px-6 font-semibold text-slate-800 whitespace-nowrap">
                            {loan.lenderName}
                          </td>
                          <td className="py-3.5 px-6 text-slate-500 whitespace-nowrap">
                            {new Date(loan.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          </td>
                          <td className="py-3.5 px-6 text-slate-600">
                            {loan.description}
                          </td>
                          <td className="py-3.5 px-6 whitespace-nowrap">
                            {loan.status === 'Fully Paid' ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-150 px-2 py-0.5 rounded-full">
                                Fully Paid
                              </span>
                            ) : loan.status === 'Partially Paid' ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold uppercase bg-blue-50 text-blue-700 border border-blue-150 px-2 py-0.5 rounded-full">
                                Partially Paid
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold uppercase bg-amber-50 text-amber-700 border border-amber-150 px-2 py-0.5 rounded-full animate-pulse">
                                Unpaid
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-6 text-right text-slate-500 font-medium whitespace-nowrap">
                            ৳ {formatNumber(loan.amount)}
                          </td>
                          <td className="py-3.5 px-6 text-right text-slate-500 font-medium whitespace-nowrap">
                            ৳ {formatNumber(loan.totalPaid || 0)}
                          </td>
                          <td className={`py-3.5 px-6 text-right font-semibold whitespace-nowrap ${loan.remainingBalance > 0 ? 'text-amber-600' : 'text-slate-500'}`}>
                            ৳ {formatNumber(loan.remainingBalance !== undefined ? loan.remainingBalance : loan.amount)}
                          </td>
                          <td className="py-3.5 px-6 text-right text-emerald-600 font-extrabold text-base whitespace-nowrap">
                            ৳ {formatNumber(loan.currentBalance)}
                          </td>
                          {isAdmin && (
                            <td className="py-3.5 px-6 whitespace-nowrap text-center">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleToggleLoan(loan._id)}
                                  className={`px-2 py-1 rounded-lg text-[9px] font-extrabold uppercase border transition-all ${
                                    loan.status === 'Fully Paid'
                                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
                                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                  }`}
                                  title={`Toggle status`}
                                >
                                  {loan.status === 'Fully Paid' ? 'Unpay' : 'Pay All'}
                                </button>
                                {loan.status !== 'Fully Paid' && (
                                  <button
                                    onClick={() => {
                                      setSelectedRepayLoan(loan)
                                      setRepayForm({
                                        amount: '',
                                        date: new Date().toISOString().split('T')[0],
                                        paymentMethod: 'Cash',
                                        notes: ''
                                      })
                                      setRepayModalOpen(true)
                                    }}
                                    className="px-2 py-1 rounded-lg text-[9px] font-extrabold uppercase border bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200 transition-all"
                                    title="Repay partial amount"
                                  >
                                    Repay
                                  </button>
                                )}
                                <button
                                  onClick={() => setExpandedLoanId(expandedLoanId === loan._id ? null : loan._id)}
                                  className="px-2 py-1 rounded-lg text-[9px] font-extrabold uppercase border bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 transition-all flex items-center gap-1"
                                  title="View Repayment History"
                                >
                                  <History size={10} />
                                  <span>{expandedLoanId === loan._id ? 'Hide' : 'History'}</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingLoanId(loan._id)
                                    setLoanForm({
                                      lenderName: loan.lenderName,
                                      amount: loan.amount.toString(),
                                      date: new Date(loan.date).toISOString().split('T')[0],
                                      description: loan.description
                                    })
                                    setShowForm(true)
                                    window.scrollTo({ top: 0, behavior: 'smooth' })
                                  }}
                                  className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 rounded-lg transition"
                                  title="Edit Loan"
                                >
                                  <Pencil size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteLoan(loan._id)}
                                  className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                                  title="Delete Loan"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                        {expandedLoanId === loan._id && (
                          <tr>
                            <td colSpan={isAdmin ? 9 : 8} className="bg-slate-50/60 p-4 border-b border-slate-100">
                              <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm max-w-4xl">
                                <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                  <History size={14} className="text-slate-400" />
                                  <span>Repayment History - {loan.lenderName}</span>
                                </h4>
                                {!loan.repayments || loan.repayments.length === 0 ? (
                                  <p className="text-xs text-slate-400 py-2">No repayment history recorded for this loan.</p>
                                ) : (
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                      <thead>
                                        <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                          <th className="py-2 px-3">Payment Date</th>
                                          <th className="py-2 px-3">Payment Method</th>
                                          <th className="py-2 px-3">Notes</th>
                                          <th className="py-2 px-3 text-right">Amount</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100">
                                        {loan.repayments.map((rep, idx) => (
                                          <tr key={rep._id || idx} className="hover:bg-slate-50/40">
                                            <td className="py-2 px-3 text-slate-600">
                                              {new Date(rep.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                                            </td>
                                            <td className="py-2 px-3">
                                              <span className="font-semibold text-slate-700">{rep.paymentMethod}</span>
                                            </td>
                                            <td className="py-2 px-3 text-slate-500 italic">
                                              {rep.notes || '—'}
                                            </td>
                                            <td className="py-2 px-3 text-right font-bold text-slate-800">
                                              ৳ {formatNumber(rep.amount)}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Repay Loan Modal */}
      {repayModalOpen && selectedRepayLoan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden"
          >
            <div className="bg-slate-50 py-4 px-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">
                Record Repayment for {selectedRepayLoan.lenderName}
              </h3>
              <button 
                onClick={() => {
                  setRepayModalOpen(false)
                  setSelectedRepayLoan(null)
                  setError(null)
                }} 
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleRepaySubmit} className="p-6 space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Remaining Balance: </span>
                <span className="text-sm font-bold text-indigo-650">৳ {formatNumber(selectedRepayLoan.remainingBalance)}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Repayment Amount (৳)
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedRepayLoan.remainingBalance}
                  required
                  placeholder="0.00"
                  value={repayForm.amount}
                  onChange={e => setRepayForm({ ...repayForm, amount: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Payment Date
                </label>
                <input
                  type="date"
                  required
                  value={repayForm.date}
                  onChange={e => setRepayForm({ ...repayForm, date: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Payment Method
                </label>
                <select
                  value={repayForm.paymentMethod}
                  onChange={e => setRepayForm({ ...repayForm, paymentMethod: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                >
                  <option value="Cash">Cash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Mobile Banking">Mobile Banking</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. First partial installment"
                  value={repayForm.notes}
                  onChange={e => setRepayForm({ ...repayForm, notes: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="submit" 
                  disabled={loading} 
                  className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl hover:bg-emerald-700 text-sm font-semibold shadow"
                >
                  {loading ? 'Submitting...' : 'Record Payment'}
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setRepayModalOpen(false)
                    setSelectedRepayLoan(null)
                    setError(null)
                  }} 
                  className="bg-slate-100 text-slate-600 px-5 py-2.5 rounded-xl hover:bg-slate-200 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
