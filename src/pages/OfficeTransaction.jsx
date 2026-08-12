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
  Briefcase, 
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

export default function OfficeTransaction() {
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
      const res = await api.get(`/office-transactions${params}`)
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
        await api.put(`/office-transactions/${editingId}`, payload)
        setSuccess('Transaction updated successfully')
      } else {
        await api.post('/office-transactions', payload)
        setSuccess('Transaction added successfully')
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
      await api.delete(`/office-transactions/${id}`)
      setSuccess('Transaction deleted')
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
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Office Ledger Transactions</h1>
          {activeProject ? (
            <p className="text-sm text-slate-500 mt-1">
              Ledger entries for <span className="font-semibold text-primary">{activeProject.name}</span>
            </p>
          ) : (
            <p className="text-sm text-slate-500 mt-1">Consolidated transactions across all office projects.</p>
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
                <span>Add Transaction</span>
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
              <span>Total Debit</span>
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
              <span>Total Credit</span>
            </div>
            <div className="text-xl font-extrabold text-slate-800">৳ {formatNumber(totalCredit)}</div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp size={18} />
          </div>
        </div>

        <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Net Balance</div>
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
            <span>{editingId ? 'Modify Ledger Entry' : 'Log New Transaction'}</span>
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
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Debit (Outgoing ৳)</label>
                <input
                  type="number" min="0" step="0.01" placeholder="0.00"
                  value={form.debit}
                  onChange={e => setForm({ ...form, debit: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Credit (Incoming ৳)</label>
                <input
                  type="number" min="0" step="0.01" placeholder="0.00"
                  value={form.credit}
                  onChange={e => setForm({ ...form, credit: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Transaction Details</label>
                <input
                  type="text" placeholder="Explain the purpose of this transaction..."
                  value={form.details}
                  onChange={e => setForm({ ...form, details: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-5 flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition font-medium text-sm shadow-sm shadow-indigo-100"
                >
                  {loading ? 'Saving...' : editingId ? 'Update Transaction' : 'Save Transaction'}
                </button>
                <button type="button" onClick={() => resetForm()} className="bg-slate-100 text-slate-700 px-4 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </motion.div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 max-w-sm w-full"
          >
            <div className="p-3 bg-red-50 text-red-600 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <AlertCircle size={24} />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">Delete Transaction?</h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              This will permanently delete this transaction ledger record. Subsequent balances in this project will be <span className="font-semibold text-indigo-600">recalculated automatically</span>.
            </p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteConfirm)} disabled={loading}
                className="flex-1 bg-red-600 text-white py-2.5 rounded-xl hover:bg-red-700 disabled:opacity-50 transition text-sm font-semibold shadow-md shadow-red-100">
                {loading ? 'Deleting...' : 'Delete'}
              </button>
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold">Cancel</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Transaction Table */}
      <div className="glass-card border border-white/20 shadow-sm rounded-2xl overflow-hidden">
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-white/50 backdrop-blur-sm">
          <div>
            <h2 className="font-bold text-slate-800 text-base">Ledger Activity Logs</h2>
            <p className="text-xs text-slate-400 mt-1">
              {activeProject ? `Project Scope: ${activeProject.name}` : 'All Projects Consolidated'} — sorted by newest
            </p>
          </div>
          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 border border-slate-200/50 px-2.5 py-1 rounded-lg">
            {transactions.length} record{transactions.length !== 1 ? 's' : ''}
          </span>
        </div>

        {fetchLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <div className="w-7 h-7 border-3 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-slate-400">Loading ledger history...</p>
            </div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm border-t border-slate-100">
            {projects.length === 0 ? (
              <div className="max-w-xs mx-auto space-y-2">
                <p>No projects found in your system.</p>
                <Link to="/office-projects" className="inline-block text-primary font-semibold hover:underline">Set up a project first →</Link>
              </div>
            ) : (
              <div className="max-w-xs mx-auto space-y-2">
                <p>No ledger activities logged {activeProject ? `in "${activeProject.name}"` : 'yet'}.</p>
                <button onClick={() => setShowForm(true)} className="text-primary font-semibold hover:underline">Log a transaction now →</button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5 text-left">Date</th>
                    {!activeProjectId && <th className="px-5 py-3.5 text-left">Project</th>}
                    <th className="px-5 py-3.5 text-left">Details</th>
                    <th className="px-5 py-3.5 text-right">Debit</th>
                    <th className="px-5 py-3.5 text-right">Credit</th>
                    <th className="px-5 py-3.5 text-right">Balance</th>
                    <th className="px-5 py-3.5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white/40">
                  {transactions.map(txn => (
                    <tr key={txn._id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="px-5 py-4 text-slate-600 whitespace-nowrap font-medium flex items-center gap-1.5">
                        <Calendar size={14} className="text-slate-400" />
                        <span>{formatDate(txn.date)}</span>
                      </td>
                      {!activeProjectId && (
                        <td className="px-5 py-4">
                          <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-100/50">
                            {txn.project?.name || '—'}
                          </span>
                        </td>
                      )}
                      <td className="px-5 py-4 text-slate-600 max-w-xs truncate font-medium">{txn.details || <span className="text-slate-300 italic">—</span>}</td>
                      <td className="px-5 py-4 text-right">
                        {Number(txn.debit) > 0 ? (
                          <span className="text-rose-600 font-bold">৳{formatNumber(txn.debit)}</span>
                        ) : (
                          <span className="text-slate-300 font-normal">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {Number(txn.credit) > 0 ? (
                          <span className="text-emerald-600 font-bold">৳{formatNumber(txn.credit)}</span>
                        ) : (
                          <span className="text-slate-300 font-normal">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span className={`font-extrabold ${Number(txn.balance) >= 0 ? 'text-indigo-700' : 'text-amber-600'}`}>
                          {Number(txn.balance) < 0 ? '− ' : ''}৳{formatNumber(Math.abs(txn.balance))}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {!isReadOnly && (
                            <button onClick={() => handleEdit(txn)}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 rounded-lg transition-all"
                              title="Edit Entry"
                            >
                              <Edit3 size={13} />
                            </button>
                          )}
                          {isAdmin && (
                            <button onClick={() => setDeleteConfirm(txn._id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg transition-all"
                              title="Delete Entry"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-50/50 border-t border-slate-200 font-bold text-xs text-slate-700">
                  <tr>
                    <td className="px-5 py-4" colSpan={!activeProjectId ? 3 : 2}>Totals Summary</td>
                    <td className="px-5 py-4 text-right text-rose-600">৳{formatNumber(totalDebit)}</td>
                    <td className="px-5 py-4 text-right text-emerald-600">৳{formatNumber(totalCredit)}</td>
                    <td className="px-5 py-4 text-right">
                      <span className={netBalance >= 0 ? 'text-indigo-700 font-extrabold' : 'text-amber-600 font-extrabold'}>
                        {netBalance < 0 ? '−' : ''}৳{formatNumber(Math.abs(netBalance))}
                      </span>
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="sm:hidden divide-y divide-slate-100">
              {transactions.map(txn => (
                <div key={txn._id} className="p-4 flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-slate-700 text-xs flex items-center gap-1">
                        <Calendar size={12} className="text-slate-400" />
                        <span>{formatDate(txn.date)}</span>
                      </div>
                      {!activeProjectId && txn.project?.name && (
                        <div className="mt-1">
                          <span className="text-[9px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-100/30">
                            {txn.project.name}
                          </span>
                        </div>
                      )}
                      {txn.details && <div className="text-xs text-slate-500 mt-1 font-medium">{txn.details}</div>}
                    </div>
                    <span className={`text-xs font-extrabold ${Number(txn.balance) >= 0 ? 'text-indigo-700' : 'text-amber-600'}`}>
                      {Number(txn.balance) < 0 ? '−' : ''}৳{formatNumber(Math.abs(txn.balance))}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center pt-1">
                    <div className="flex gap-1.5 text-[10px] font-bold">
                      {Number(txn.debit) > 0 && (
                        <span className="text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-lg border border-rose-100/30 flex items-center gap-0.5">
                          <TrendingDown size={10} />
                          <span>Dr: ৳{formatNumber(txn.debit)}</span>
                        </span>
                      )}
                      {Number(txn.credit) > 0 && (
                        <span className="text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-100/30 flex items-center gap-0.5">
                          <TrendingUp size={10} />
                          <span>Cr: ৳{formatNumber(txn.credit)}</span>
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      {!isReadOnly && (
                        <button 
                          onClick={() => handleEdit(txn)} 
                          className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200/80 rounded-md transition-colors"
                        >
                          <Edit3 size={12} />
                        </button>
                      )}
                      {isAdmin && (
                        <button 
                          onClick={() => setDeleteConfirm(txn._id)} 
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200/80 rounded-md transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
