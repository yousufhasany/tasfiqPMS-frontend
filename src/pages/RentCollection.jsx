import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { sortPaymentsDesc } from '../utils/files'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  CreditCard, 
  Calendar, 
  User, 
  FileText, 
  Check, 
  AlertCircle, 
  Coins,
  Edit3,
  Trash2,
  X
} from 'lucide-react'

function formatRentMonth(monthStr) {
  if (!monthStr) return '—'
  try {
    const [year, month] = monthStr.split('-')
    const date = new Date(Number(year), Number(month) - 1)
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  } catch {
    return monthStr
  }
}

export default function RentCollection() {
  const { user } = useAuth()
  const isReadOnly = user?.role?.toLowerCase() === 'manager'
  const currentMonthStr = new Date().toISOString().slice(0, 7)
  const todayStr = new Date().toISOString().split('T')[0]

  const [rentedProperties, setRentedProperties] = useState([])
  const [payments, setPayments] = useState([])
  const [form, setForm] = useState({ 
    property: '', 
    tenant: '', 
    amount: '', 
    paymentDate: todayStr, 
    rentMonth: currentMonthStr, 
    notes: '' 
  })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [loading, setLoading] = useState(false)

  // Edit payment state
  const [editingPayment, setEditingPayment] = useState(null)
  const [editForm, setEditForm] = useState({ amount: '', paymentDate: '', rentMonth: '', notes: '' })
  const [editError, setEditError] = useState(null)
  const [savingEdit, setSavingEdit] = useState(false)

  const loadPayments = () => {
    api.get('/payments')
      .then(r => setPayments(sortPaymentsDesc(r.data || [])))
      .catch(() => setPayments([]))
  }

  const load = () => {
    api.get('/payments/rented-properties')
      .then(r => setRentedProperties(Array.isArray(r.data) ? r.data : []))
      .catch(() => setRentedProperties([]))
    loadPayments()
  }

  useEffect(() => {
    load()
  }, [])

  const handlePropertyChange = e => {
    const propId = e.target.value
    const prop = rentedProperties.find(p => p._id === propId)
    setForm({
      ...form,
      property: propId,
      tenant: prop?.tenant?._id || '',
      amount: prop?.monthlyRent || ''
    })
  }

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const { data: newPayment } = await api.post('/payments', {
        property: form.property,
        tenant: form.tenant,
        amount: Number(form.amount),
        paymentDate: form.paymentDate,
        rentMonth: form.rentMonth,
        notes: form.notes
      })
      setSuccess('Payment recorded successfully')
      setForm({ property: '', tenant: '', amount: '', paymentDate: todayStr, rentMonth: currentMonthStr, notes: '' })
      setPayments(prev => sortPaymentsDesc([newPayment, ...prev]))
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to record payment')
    } finally {
      setLoading(false)
    }
  }

  const openEditPayment = (p) => {
    setEditForm({
      amount: p.amount,
      paymentDate: p.paymentDate ? new Date(p.paymentDate).toISOString().split('T')[0] : todayStr,
      rentMonth: p.rentMonth || currentMonthStr,
      notes: p.notes || ''
    })
    setEditError(null)
    setEditingPayment(p)
  }

  const handleUpdatePayment = async (e) => {
    e.preventDefault()
    setSavingEdit(true)
    setEditError(null)
    try {
      const { data: updated } = await api.put(`/payments/${editingPayment._id}`, {
        amount: Number(editForm.amount),
        paymentDate: editForm.paymentDate,
        rentMonth: editForm.rentMonth,
        notes: editForm.notes
      })
      setPayments(prev => prev.map(p => p._id === editingPayment._id ? updated : p))
      setEditingPayment(null)
      setSuccess('Payment updated successfully')
    } catch (err) {
      setEditError(err.response?.data?.msg || 'Failed to update payment')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDeletePayment = async (paymentId) => {
    if (!window.confirm('Are you sure you want to delete this payment record?')) return
    try {
      await api.delete(`/payments/${paymentId}`)
      setPayments(prev => prev.filter(p => p._id !== paymentId))
      setSuccess('Payment record deleted')
    } catch {
      setError('Failed to delete payment record')
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Rent Collection</h1>
        <p className="text-sm text-slate-500 mt-1">Record and view monthly rent payments from tenants.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Collect Monthly Rent Form Card */}
        <motion.div 
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 sm:p-8 rounded-2xl border border-white/20 shadow-xl"
        >
          {/* Card Header */}
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100/60 mb-6">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl animate-pulse-slow">
              <Coins size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">Collect Monthly Rent</h2>
              <p className="text-xs text-slate-400 mt-0.5">Record incoming tenant payments for active leases.</p>
            </div>
          </div>

          {/* Alerts */}
          {error && (
            <div className="mb-5 text-xs text-red-700 bg-red-50 border border-red-100 rounded-xl p-3 flex items-start gap-1.5 shadow-sm">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="mb-5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-start gap-1.5 shadow-sm">
              <Check size={15} className="mt-0.5 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {Array.isArray(rentedProperties) && rentedProperties.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-slate-400 bg-slate-50/50 rounded-xl border border-slate-100">
              <Coins size={32} className="stroke-1 mb-2 opacity-60" />
              <p className="text-sm">No rented properties. Rent a property first.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Property</label>
                <select 
                  required 
                  value={form.property} 
                  onChange={handlePropertyChange}
                  className="w-full premium-input px-3.5 py-2.5 rounded-xl text-slate-700 focus:outline-none text-sm transition-all"
                >
                  <option value="">Select property</option>
                  {(Array.isArray(rentedProperties) ? rentedProperties : []).map(p => (
                    <option key={p._id} value={p._id}>{p.propertyName} — {p.tenant?.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tenant</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User size={16} />
                  </div>
                  <input 
                    readOnly 
                    value={rentedProperties.find(p => p._id === form.property)?.tenant?.name || ''}
                    placeholder="Auto-selected tenant"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 text-slate-500 focus:outline-none text-sm transition-all" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Amount (৳)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none font-semibold text-slate-400">
                    ৳
                  </div>
                  <input 
                    type="number" 
                    min="0" 
                    required 
                    value={form.amount}
                    onChange={e => setForm({ ...form, amount: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 premium-input rounded-xl text-slate-700 focus:outline-none text-sm transition-all" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Payment Date</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Calendar size={16} />
                    </div>
                    <input 
                      type="date" 
                      required 
                      value={form.paymentDate}
                      onChange={e => setForm({ ...form, paymentDate: e.target.value })}
                      className="w-full pl-10 pr-3.5 py-2.5 premium-input rounded-xl text-slate-700 focus:outline-none text-sm transition-all" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Rent Month</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Calendar size={16} />
                    </div>
                    <input 
                      type="month" 
                      required 
                      value={form.rentMonth}
                      onChange={e => setForm({ ...form, rentMonth: e.target.value })}
                      className="w-full pl-10 pr-3.5 py-2.5 premium-input rounded-xl text-slate-700 focus:outline-none text-sm transition-all" 
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Notes</label>
                <div className="relative">
                  <div className="absolute top-3 left-3.5 flex items-start pointer-events-none text-slate-400">
                    <FileText size={16} />
                  </div>
                  <textarea 
                    rows={3} 
                    value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })}
                    placeholder="Add any payment notes..."
                    className="w-full pl-10 pr-3.5 py-2.5 premium-input rounded-xl text-slate-700 focus:outline-none text-sm transition-all" 
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-3 px-4 rounded-xl hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition-all font-semibold text-sm shadow-md shadow-indigo-100 flex justify-center items-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    <span>Save Payment</span>
                  </>
                )}
              </button>
            </form>
          )}
        </motion.div>

        {/* Payment History Card */}
        <motion.div 
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 sm:p-8 rounded-2xl border border-white/20 shadow-xl"
        >
          {/* Card Header */}
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100/60 mb-6">
            <div className="p-2.5 bg-violet-50 text-violet-600 rounded-xl">
              <CreditCard size={20} />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-bold text-slate-800">Payment History</h2>
              <p className="text-xs text-slate-400 mt-0.5">Recent transaction logs, newest payments first.</p>
            </div>
          </div>

          {payments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 bg-slate-50/50 rounded-xl border border-slate-100">
              <CreditCard size={40} className="stroke-1 mb-3 opacity-60" />
              <p className="text-sm">No payments recorded yet.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {(Array.isArray(payments) ? payments : []).map((p, idx) => (
                <div 
                  key={p._id || idx} 
                  className="p-4 rounded-xl border border-slate-100/60 bg-white/40 hover:bg-white/70 transition-all hover:shadow-sm"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="font-semibold text-slate-800 text-sm">{p.property?.propertyName || 'Unknown Property'}</div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <User size={12} className="text-slate-400" />
                        <span>{p.tenant?.name || 'Unknown Tenant'}</span>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="font-bold text-slate-900 text-sm">৳ {Number(p.amount).toLocaleString('en-IN')}</div>
                      <div className="flex items-center justify-end gap-1.5 text-xs text-slate-500">
                        <Calendar size={12} className="text-slate-400" />
                        <span>{new Date(p.paymentDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                  {p.notes && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100/50 flex items-start gap-1.5 text-xs text-slate-500 bg-slate-50/30 p-1.5 rounded-lg">
                      <FileText size={12} className="text-slate-400 mt-0.5 shrink-0" />
                      <span className="italic">{p.notes}</span>
                    </div>
                  )}
                  <div className="mt-3 pt-2.5 border-t border-slate-100/50 flex justify-between items-center gap-2">
                    <span className="text-[10px] text-slate-400">Collected for: <strong className="text-indigo-600 font-bold">{formatRentMonth(p.rentMonth)}</strong></span>
                    {!isReadOnly && (
                      <div className="flex gap-2.5">
                        <button 
                          onClick={() => openEditPayment(p)}
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                          title="Edit Payment"
                        >
                          <Edit3 size={11} />
                          <span>Edit</span>
                        </button>
                        <button 
                          onClick={() => handleDeletePayment(p._id)}
                          className="text-xs font-bold text-rose-600 hover:text-rose-800 flex items-center gap-1 transition-colors"
                          title="Delete Payment"
                        >
                          <Trash2 size={11} />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Edit Payment Modal */}
      <AnimatePresence>
        {editingPayment && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md border border-slate-100"
            >
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                  <Edit3 size={18} className="text-indigo-500" />
                  <span>Modify Payment Record</span>
                </h3>
                <button onClick={() => setEditingPayment(null)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                  <X size={16} />
                </button>
              </div>

              {editError && (
                <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl px-3.5 py-2.5 flex items-start gap-1.5">
                  <AlertCircle size={16} className="mt-0.5" />
                  <span>{editError}</span>
                </div>
              )}

              <form onSubmit={handleUpdatePayment} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                    Amount (৳) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editForm.amount}
                    onChange={e => setEditForm({ ...editForm, amount: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                    Payment Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={editForm.paymentDate}
                    onChange={e => setEditForm({ ...editForm, paymentDate: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                    Rent Month <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="month"
                    required
                    value={editForm.rentMonth}
                    onChange={e => setEditForm({ ...editForm, rentMonth: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                    Notes
                  </label>
                  <textarea
                    rows={3}
                    value={editForm.notes}
                    onChange={e => setEditForm({ ...editForm, notes: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 resize-none"
                    placeholder="Add notes..."
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="flex-1 bg-primary text-white py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition text-sm font-semibold shadow-sm"
                  >
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPayment(null)}
                    disabled={savingEdit}
                    className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
