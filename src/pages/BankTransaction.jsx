import React, { useEffect, useState, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../services/api'
import { formatNumber } from '../utils/files'
import { useAuth } from '../contexts/AuthContext'
import { 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  Trash2, 
  Edit3, 
  Filter, 
  Landmark, 
  FolderGit2, 
  Check, 
  AlertCircle, 
  X,
  CreditCard,
  TrendingUp,
  TrendingDown,
  DollarSign
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const EMPTY_FORM = { project: '', date: '', details: '', debit: '', credit: '' }

function formatDate(d) {
  if (!d) return ''
  const dt = new Date(d)
  return isNaN(dt) ? '' : dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

function toInputDate(d) {
  if (!d) return ''
  const dt = new Date(d)
  if (isNaN(dt)) return ''
  return dt.toISOString().split('T')[0]
}

export default function BankTransaction() {
  const { user } = useAuth()
  const isAdmin = user?.role?.toLowerCase() === 'admin' || user?.role?.toLowerCase() === 'admin2'
  const isReadOnly = user?.role?.toLowerCase() === 'manager'
  const [searchParams, setSearchParams] = useSearchParams()

  const [projects, setProjects] = useState([])
  const [activeProjectId, setActiveProjectId] = useState(searchParams.get('project') || '')
  const activeProject = projects.find(p => p._id === activeProjectId)

  const [transactions, setTransactions] = useState([])
  const [form, setForm] = useState({ ...EMPTY_FORM, project: activeProjectId })
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const loadProjects = useCallback(async () => {
    try {
      const res = await api.get('/office-projects')
      setProjects(Array.isArray(res.data) ? res.data : [])
    } catch {
      setProjects([])
    }
  }, [])

  const loadTransactions = useCallback(async (projectId) => {
    setFetchLoading(true)
    try {
      const params = projectId ? `?project=${projectId}` : ''
      const res = await api.get(`/bank-transactions${params}`)
      setTransactions(Array.isArray(res.data) ? res.data : [])
    } catch {
      setTransactions([])
    } finally {
      setFetchLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  useEffect(() => {
    loadTransactions(activeProjectId)
  }, [loadTransactions, activeProjectId])

  const switchProject = (id) => {
    setActiveProjectId(id)
    if (id) {
      setSearchParams({ project: id })
    } else {
      setSearchParams({})
    }
    setForm(prev => ({ ...prev, project: id }))
    resetForm(id)
  }

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => setSuccess(null), 3000)
      return () => clearTimeout(t)
    }
  }, [success])

  const resetForm = (projectId = activeProjectId) => {
    setForm({ ...EMPTY_FORM, project: projectId || '' })
    setEditingId(null)
    setError(null)
    setShowForm(false)
  }

  const handleEdit = (txn) => {
    setForm({
      project: txn.project?._id || txn.project || activeProjectId,
      date: toInputDate(txn.date),
      details: txn.details || '',
      debit: txn.debit || '',
      credit: txn.credit || ''
    })
    setEditingId(txn._id)
    setError(null)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.project) {
      setError('Please select a project first')
      return
    }
    setLoading(true)
    setError(null)

    const payload = {
      project: form.project,
      date: form.date,
      details: form.details,
      debit: Number(form.debit || 0),
      credit: Number(form.credit || 0)
    }

    try {
      if (editingId) {
        await api.put(`/bank-transactions/${editingId}`, payload)
        setSuccess('Bank transaction updated successfully')
      } else {
        await api.post('/bank-transactions', payload)
        setSuccess('Bank transaction recorded successfully')
      }
      resetForm()
      await loadTransactions(activeProjectId)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to save transaction')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    setLoading(true)
    try {
      await api.delete(`/bank-transactions/${id}`)
      setSuccess('Bank transaction deleted')
      setDeleteConfirm(null)
      await loadTransactions(activeProjectId)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete transaction')
    } finally {
      setLoading(false)
    }
  }

  const totalDebit = transactions.reduce((s, t) => s + Number(t.debit || 0), 0)
  const totalCredit = transactions.reduce((s, t) => s + Number(t.credit || 0), 0)
  const netBalance = totalCredit - totalDebit

  const activeProjects = projects.filter(p => p.status === 'active')
  const closedProjects = projects.filter(p => p.status === 'closed')

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Landmark className="text-violet-600" size={24} />
            <span>Bank Ledger Transactions</span>
          </h1>
          {activeProject ? (
            <p className="text-sm text-slate-500 mt-1">
              Bank statements under project: <span className="font-semibold text-primary">{activeProject.name}</span>
            </p>
          ) : (
            <p className="text-sm text-slate-500 mt-1">Consolidated bank ledger entries across all projects.</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link 
            to="/office-projects" 
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 px-3.5 py-2 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
          >
            <FolderGit2 size={15} />
            <span>Manage Projects</span>
          </Link>
          <button
            onClick={() => { resetForm(); setShowForm(v => !v) }}
            className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2 rounded-xl hover:from-indigo-700 hover:to-violet-700 transition-all text-sm font-medium shadow-md shadow-indigo-100"
          >
            {showForm && !editingId ? (
              <>
                <X size={15} />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Plus size={15} />
                <span>Log Bank Txn</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Project Filter Tabs */}
      <div className="glass-card border border-white/20 shadow-sm rounded-2xl p-4 overflow-hidden">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 ml-1">
          <Filter size={13} />
          <span>Scope Filters</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => switchProject('')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
              !activeProjectId
                ? 'bg-primary text-white border-primary shadow-sm shadow-indigo-100'
                : 'bg-white border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            All Projects
          </button>
          {activeProjects.map(p => (
            <button
              key={p._id}
              onClick={() => switchProject(p._id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                activeProjectId === p._id
                  ? 'bg-primary text-white border-primary shadow-sm shadow-indigo-100'
                  : 'bg-white border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {p.name}
            </button>
          ))}
          {closedProjects.map(p => (
            <button
              key={p._id}
              onClick={() => switchProject(p._id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                activeProjectId === p._id
                  ? 'bg-slate-700 text-white border-slate-700 shadow-sm shadow-slate-100'
                  : 'bg-white border-slate-200/80 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{p.name}</span>
              <span className="text-[9px] font-bold uppercase ml-1 opacity-70">(Closed)</span>
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              <span>Total Withdrawals (Debit)</span>
            </div>
            <div className="text-xl font-extrabold text-slate-800">৳ {formatNumber(totalDebit)}</div>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <TrendingDown size={18} />
          </div>
        </div>

        <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Total Deposits (Credit)</span>
            </div>
            <div className="text-xl font-extrabold text-slate-800">৳ {formatNumber(totalCredit)}</div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp size={18} />
          </div>
        </div>

        <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Bank Net Balance</div>
            <div className={`text-xl font-extrabold ${netBalance >= 0 ? 'text-indigo-600' : 'text-amber-600'}`}>
              {netBalance < 0 ? '− ' : ''}৳ {formatNumber(Math.abs(netBalance))}
            </div>
          </div>
          <div className={`p-3 rounded-xl ${netBalance >= 0 ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'}`}>
            <DollarSign size={18} />
          </div>
        </div>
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

      {/* Add / Edit Form */}
      {showForm && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card border border-white/20 shadow-md p-6 rounded-2xl"
        >
          <h2 className="text-base font-bold mb-5 text-slate-800 flex items-center gap-2">
            <CreditCard size={18} className="text-indigo-500" />
            <span>{editingId ? 'Modify Bank Entry' : 'Log Bank Transaction'}</span>
          </h2>
          {projects.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-sm border border-dashed rounded-xl">
              No projects configured. <Link to="/office-projects" className="text-primary font-semibold hover:underline">Configure a project first →</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="sm:col-span-2 lg:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                  Project <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={form.project}
                  onChange={e => setForm({ ...form, project: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white cursor-pointer"
                >
                  <option value="">Select project…</option>
                  {projects.filter(p => p.status === 'active').map(p => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                  {closedProjects.length > 0 && (
                    <optgroup label="Closed Projects">
                      {closedProjects.map(p => (
                        <option key={p._id} value={p._id}>{p.name} (closed)</option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Withdrawal (Debit ৳)</label>
                <input
                  type="number" min="0" step="0.01" placeholder="0.00"
                  value={form.debit}
                  onChange={e => setForm({ ...form, debit: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Deposit (Credit ৳)</label>
                <input
                  type="number" min="0" step="0.01" placeholder="0.00"
                  value={form.credit}
                  onChange={e => setForm({ ...form, credit: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Details / Description</label>
                <input
                  type="text"
                  placeholder="E.g., Cheque deposit, Bank interest, Transfer from Main Account..."
                  value={form.details}
                  onChange={e => setForm({ ...form, details: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-5 flex gap-2 pt-2 justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-6 py-2.5 rounded-xl hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition text-sm font-semibold shadow-md shadow-indigo-100"
                >
                  {loading ? 'Saving...' : editingId ? 'Update Log' : 'Record Log'}
                </button>
                <button
                  type="button"
                  onClick={() => resetForm()}
                  className="bg-slate-100 text-slate-700 px-6 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </motion.div>
      )}

      {/* Transactions History List / Table */}
      <div className="glass-card border border-white/20 shadow-sm rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100/60 bg-white/30 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-base">Statement History</h3>
          <span className="text-xs text-slate-400">Showing {transactions.length} record{transactions.length !== 1 ? 's' : ''}</span>
        </div>

        {fetchLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-2">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-slate-400">Fetching bank records...</span>
            </div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-16 text-slate-400 bg-white/40">
            <Landmark size={36} className="mx-auto stroke-1 opacity-60 mb-2" />
            <p className="text-sm">No bank transactions found for the selection.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-6">Date</th>
                  <th className="py-3 px-6">Project</th>
                  <th className="py-3 px-6">Description</th>
                  <th className="py-3 px-6 text-right">Debit (Out ৳)</th>
                  <th className="py-3 px-6 text-right">Credit (In ৳)</th>
                  <th className="py-3 px-6 text-right">Running Balance</th>
                  <th className="py-3 px-6 text-center w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white/40">
                {transactions.map(t => (
                  <tr key={t._id} className="hover:bg-white/70 transition-colors">
                    <td className="py-3.5 px-6 whitespace-nowrap text-slate-600 font-medium">
                      {formatDate(t.date)}
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                        {t.project?.name || 'Unassigned'}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {t.details || <span className="text-slate-400 italic">No description</span>}
                    </td>
                    <td className="py-3.5 px-6 text-right text-rose-600 font-semibold">
                      {t.debit > 0 ? `৳ ${formatNumber(t.debit)}` : '—'}
                    </td>
                    <td className="py-3.5 px-6 text-right text-emerald-600 font-semibold">
                      {t.credit > 0 ? `৳ ${formatNumber(t.credit)}` : '—'}
                    </td>
                    <td className="py-3.5 px-6 text-right font-extrabold text-slate-800">
                      ৳ {formatNumber(t.balance)}
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        {!isReadOnly && (
                          <button
                            onClick={() => handleEdit(t)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50/50 rounded-lg transition-all"
                            title="Edit transaction details"
                          >
                            <Edit3 size={14} />
                          </button>
                        )}
                        {isAdmin && (
                          <div className="relative">
                            {deleteConfirm === t._id ? (
                              <div className="absolute right-0 top-1/2 -translate-y-1/2 bg-white border border-slate-200 rounded-xl shadow-lg p-2.5 flex items-center gap-1.5 z-10 animate-in fade-in zoom-in duration-100">
                                <span className="text-[10px] font-bold text-slate-500 uppercase mr-1">Delete?</span>
                                <button
                                  onClick={() => handleDelete(t._id)}
                                  className="bg-rose-600 text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg hover:bg-rose-700"
                                >
                                  Yes
                                </button>
                                <button
                                  onClick={() => setDeleteConfirm(null)}
                                  className="bg-slate-100 text-slate-600 text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg hover:bg-slate-200"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeleteConfirm(t._id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 rounded-lg transition-all"
                                title="Remove ledger entry"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
