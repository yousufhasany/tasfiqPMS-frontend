import React, { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import { formatNumber } from '../utils/files'
import { useAuth } from '../contexts/AuthContext'
import { 
  Landmark, 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle, 
  X,
  CreditCard,
  TrendingUp,
  DollarSign,
  Calendar,
  FileText,
  Pencil
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const EMPTY_FORM = { bankName: '', accountName: '', accountNumber: '', openingBalance: '', date: '', notes: '' }

export default function BankManagement() {
  const { user } = useAuth()
  const isAdmin = user?.role?.toLowerCase() === 'admin' || user?.role?.toLowerCase() === 'admin2'
  const isManager = user?.role?.toLowerCase() === 'manager'
  const isFinanceManager = user?.role?.toLowerCase() === 'finance_manager'

  const [accounts, setAccounts] = useState([])
  const [form, setForm] = useState({ ...EMPTY_FORM, date: new Date().toISOString().split('T')[0] })
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const loadAccounts = useCallback(async () => {
    setFetchLoading(true)
    try {
      const res = await api.get('/bank-accounts')
      setAccounts(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      console.error(err)
      setAccounts([])
    } finally {
      setFetchLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAccounts()
  }, [loadAccounts])

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => setSuccess(null), 3000)
      return () => clearTimeout(t)
    }
  }, [success])

  const resetForm = () => {
    setForm({ ...EMPTY_FORM, date: new Date().toISOString().split('T')[0] })
    setEditingId(null)
    setError(null)
    setShowForm(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const payload = {
      ...form,
      openingBalance: Number(form.openingBalance || 0)
    }

    try {
      if (editingId) {
        await api.put(`/bank-accounts/${editingId}`, payload)
        setSuccess('Bank account updated successfully')
      } else {
        await api.post('/bank-accounts', payload)
        setSuccess('Bank account added successfully')
      }
      resetForm()
      await loadAccounts()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to save bank account')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    setLoading(true)
    try {
      await api.delete(`/bank-accounts/${id}`)
      setSuccess('Bank account deleted')
      setDeleteConfirm(null)
      await loadAccounts()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete bank account')
    } finally {
      setLoading(false)
    }
  }

  const totalBalance = accounts.reduce((s, a) => s + Number(a.currentBalance || 0), 0)

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Landmark className="text-indigo-600" size={24} />
            <span>Bank Account Management</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure bank accounts, set opening balances, and monitor unassigned company funds.
          </p>
        </div>
        {(isAdmin || isManager || isFinanceManager) && (
          <button
            onClick={() => {
              if (showForm) {
                resetForm()
              } else {
                setShowForm(true)
              }
            }}
            className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2 rounded-xl hover:from-indigo-700 hover:to-violet-700 transition-all text-sm font-medium shadow-md shadow-indigo-100"
          >
            {showForm ? (
              <>
                <X size={15} />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Plus size={15} />
                <span>Add Bank Account</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between bg-white/50">
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Total Active Accounts</div>
            <div className="text-2xl font-extrabold text-slate-800">{accounts.length}</div>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Landmark size={20} />
          </div>
        </div>

        <div className="glass-card rounded-2xl border border-white/20 p-5 shadow-sm flex items-center justify-between bg-white/50">
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Total Bank Balance</div>
            <div className="text-2xl font-extrabold text-emerald-600">৳ {formatNumber(totalBalance)}</div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <DollarSign size={20} />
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

      {/* Add Form */}
      {showForm && (isAdmin || isManager || isFinanceManager) && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card border border-white/20 shadow-md p-6 rounded-2xl bg-white"
        >
          <h2 className="text-base font-bold mb-5 text-slate-800 flex items-center gap-2">
            <CreditCard size={18} className="text-indigo-500" />
            <span>{editingId ? 'Edit Configured Bank Account' : 'Configure New Bank Account'}</span>
          </h2>
          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                Bank Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Dutch Bangla Bank"
                value={form.bankName}
                onChange={e => setForm({ ...form, bankName: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                Account Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Project Operations Account"
                value={form.accountName}
                onChange={e => setForm({ ...form, accountName: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5 font-semibold">Account Number (Optional)</label>
              <input
                type="text"
                placeholder="e.g. 123-456-789"
                value={form.accountNumber}
                onChange={e => setForm({ ...form, accountNumber: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                Opening Balance (৳) <span className="text-red-500">*</span>
              </label>
              <input
                type="number" min="0" step="0.01" required
                placeholder="0.00"
                value={form.openingBalance}
                onChange={e => setForm({ ...form, openingBalance: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                Opening Date <span className="text-red-500">*</span>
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Notes</label>
              <input
                type="text"
                placeholder="Remarks, Branch details..."
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3 bg-white"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex gap-2 pt-2 justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-6 py-2.5 rounded-xl hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition text-sm font-semibold shadow-md shadow-indigo-100"
              >
                {loading ? 'Saving...' : editingId ? 'Update Account' : 'Add Account'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-slate-100 text-slate-700 px-6 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Bank Accounts List */}
      <div className="glass-card border border-white/20 shadow-sm rounded-2xl overflow-hidden bg-white/40">
        <div className="px-6 py-4 border-b border-slate-100 bg-white flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-base">Configured Bank Accounts</h3>
          <span className="text-xs text-slate-450">Showing {accounts.length} bank account{accounts.length !== 1 ? 's' : ''}</span>
        </div>

        {fetchLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-2">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-slate-400">Loading bank profiles...</span>
            </div>
          </div>
        ) : accounts.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Landmark size={36} className="mx-auto stroke-1 opacity-60 mb-2" />
            <p className="text-sm">No bank accounts configured.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Bank Name</th>
                  <th className="py-3.5 px-6">Account Name</th>
                  <th className="py-3.5 px-6">Account Number</th>
                  <th className="py-3.5 px-6 text-right">Opening Balance</th>
                  <th className="py-3.5 px-6 text-right">Current Available Balance</th>
                  <th className="py-3.5 px-6">Opening Date</th>
                  {isAdmin && <th className="py-3.5 px-6 text-center w-28">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map(account => (
                  <tr key={account._id} className="hover:bg-white/50 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-800 whitespace-nowrap">
                      {account.bankName}
                    </td>
                    <td className="py-4 px-6 text-slate-600 whitespace-nowrap">
                      {account.accountName}
                    </td>
                    <td className="py-4 px-6 text-slate-500 whitespace-nowrap">
                      {account.accountNumber || <span className="text-slate-300 italic">N/A</span>}
                    </td>
                    <td className="py-4 px-6 text-right text-slate-500 font-medium whitespace-nowrap">
                      ৳ {formatNumber(account.openingBalance)}
                    </td>
                    <td className="py-4 px-6 text-right text-emerald-600 font-extrabold text-base whitespace-nowrap">
                      ৳ {formatNumber(account.currentBalance)}
                    </td>
                    <td className="py-4 px-6 text-slate-500 whitespace-nowrap">
                      {new Date(account.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </td>
                    {isAdmin && (
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center justify-center">
                          {deleteConfirm === account._id ? (
                            <div className="flex items-center gap-1.5 animate-in fade-in zoom-in duration-100">
                              <span className="text-[10px] font-bold text-slate-500 uppercase mr-1">Delete?</span>
                              <button
                                onClick={() => handleDelete(account._id)}
                                className="bg-rose-600 text-white text-[10px] font-bold uppercase px-2 py-1 rounded-lg hover:bg-rose-700"
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(null)}
                                className="bg-slate-100 text-slate-600 text-[10px] font-bold uppercase px-2 py-1 rounded-lg hover:bg-slate-200"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingId(account._id)
                                  setForm({
                                    bankName: account.bankName,
                                    accountName: account.accountName,
                                    accountNumber: account.accountNumber || '',
                                    openingBalance: account.openingBalance.toString(),
                                    date: new Date(account.date).toISOString().split('T')[0],
                                    notes: account.notes || ''
                                  })
                                  setShowForm(true)
                                  window.scrollTo({ top: 0, behavior: 'smooth' })
                                }}
                                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                title="Edit Account Profile"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(account._id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                title="Delete Account Profile"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    )}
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
