import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { sortPaymentsDesc } from '../utils/files'
import { motion } from 'framer-motion'
import { 
  CreditCard, 
  Calendar, 
  User, 
  FileText, 
  Check, 
  AlertCircle, 
  Coins 
} from 'lucide-react'

export default function RentCollection() {
  const [rentedProperties, setRentedProperties] = useState([])
  const [payments, setPayments] = useState([])
  const [form, setForm] = useState({ property: '', tenant: '', amount: '', paymentDate: '', notes: '' })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [loading, setLoading] = useState(false)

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
        notes: form.notes
      })
      setSuccess('Payment recorded successfully')
      setForm({ property: '', tenant: '', amount: '', paymentDate: '', notes: '' })
      setPayments(prev => sortPaymentsDesc([newPayment, ...prev]))
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to record payment')
    } finally {
      setLoading(false)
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
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
