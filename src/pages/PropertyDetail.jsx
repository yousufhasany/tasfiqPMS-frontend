import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import StatusBadge from '../components/StatusBadge'
import { getFileUrl, sortPaymentsDesc, formatNumber } from '../utils/files'
import { 
  ArrowLeft, 
  Trash2, 
  Building2, 
  MapPin, 
  Calendar, 
  DollarSign, 
  UserCheck, 
  UserPlus, 
  Edit3, 
  Check, 
  X, 
  FileText, 
  AlertCircle,
  Phone,
  Home
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

function formatDateInput(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toISOString().split('T')[0]
}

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

export default function PropertyDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isReadOnly = user?.role?.toLowerCase() === 'manager'
  const [data, setData] = useState(null)
  const [editingTenant, setEditingTenant] = useState(false)
  const [editingRent, setEditingRent] = useState(false)
  const [editingRentStart, setEditingRentStart] = useState(false)
  const [tenantForm, setTenantForm] = useState({ name: '', address: '', mobile: '' })
  const [rentPrice, setRentPrice] = useState('')
  const [rentStartDate, setRentStartDate] = useState('')
  const [msg, setMsg] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  // Edit payment state
  const currentMonthStr = new Date().toISOString().slice(0, 7)
  const todayStr = new Date().toISOString().split('T')[0]
  const [editingPayment, setEditingPayment] = useState(null)
  const [editForm, setEditForm] = useState({ amount: '', paymentDate: '', rentMonth: '', notes: '' })
  const [editError, setEditError] = useState(null)
  const [savingEdit, setSavingEdit] = useState(false)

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
      await api.put(`/payments/${editingPayment._id}`, {
        amount: Number(editForm.amount),
        paymentDate: editForm.paymentDate,
        rentMonth: editForm.rentMonth,
        notes: editForm.notes
      })
      setEditingPayment(null)
      setMsg('Payment record updated successfully')
      load()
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
      setMsg('Payment record deleted')
      load()
    } catch {
      setMsg('Failed to delete payment record')
    }
  }

  const load = () => {
    api.get(`/properties/${id}`).then(r => {
      setData({ ...r.data, payments: sortPaymentsDesc(r.data.payments || []) })
      if (r.data.property.tenant) {
        setTenantForm({
          name: r.data.property.tenant.name,
          address: r.data.property.tenant.address,
          mobile: r.data.property.tenant.mobile
        })
      }
      setRentPrice(r.data.property.monthlyRent)
      setRentStartDate(formatDateInput(r.data.property.rentStartDate))
    }).catch(() => {})
  }

  useEffect(() => { load() }, [id])

  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => setMsg(null), 3000)
      return () => clearTimeout(t)
    }
  }, [msg])

  const saveTenant = async () => {
    try {
      await api.put(`/tenants/${data.property.tenant._id}`, tenantForm)
      setEditingTenant(false)
      setMsg('Tenant details updated successfully')
      load()
    } catch {
      setMsg('Failed to update tenant details')
    }
  }

  const saveRentPrice = async () => {
    try {
      await api.put(`/properties/${id}/rent-price`, { monthlyRent: Number(rentPrice) })
      setEditingRent(false)
      setMsg('Rent rate updated successfully')
      load()
    } catch {
      setMsg('Failed to update rent rate')
    }
  }

  const saveRentStartDate = async () => {
    try {
      await api.put(`/properties/${id}/rent-start-date`, { rentStartDate })
      setEditingRentStart(false)
      setMsg('Rent initiation date updated')
      load()
    } catch {
      setMsg('Failed to update rent start date')
    }
  }

  const deleteProperty = async () => {
    setDeleting(true)
    try {
      await api.delete(`/properties/${id}`)
      navigate('/properties')
    } catch (err) {
      setMsg('Failed to delete property')
      setDeleting(false)
      setShowDeleteModal(false)
    }
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Retrieving property records...</p>
        </div>
      </div>
    )
  }

  const { property, payments } = data
  const tenant = property.tenant
  const nidUrl = tenant ? getFileUrl(tenant.nidDocument) : null

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* ── Delete Confirmation Modal ── */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 max-w-sm w-full"
            >
              <div className="p-3 bg-red-50 text-red-600 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <AlertCircle size={24} />
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-1">Delete Property?</h3>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                You are about to delete <span className="font-semibold text-slate-700">"{property.propertyName}"</span>. This will erase the property records and all associated transaction histories.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={deleteProperty}
                  disabled={deleting}
                  className="flex-1 bg-red-600 text-white py-2.5 rounded-xl hover:bg-red-700 disabled:opacity-50 transition text-sm font-semibold shadow-md shadow-red-100"
                >
                  {deleting ? 'Deleting...' : 'Delete Property'}
                </button>
                <button 
                  onClick={() => setShowDeleteModal(false)} 
                  className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between gap-3">
        <Link 
          to="/properties" 
          className="flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Properties</span>
        </Link>
        {!isReadOnly && (
          <button 
            onClick={() => setShowDeleteModal(true)} 
            className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100 rounded-xl transition-colors"
          >
            <Trash2 size={14} />
            <span>Delete Unit</span>
          </button>
        )}
      </div>

      <AnimatePresence>
        {msg && (
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`p-3.5 rounded-xl text-sm flex items-center gap-2 shadow-sm border ${
              msg.includes('Failed') 
                ? 'bg-rose-50 border-rose-100 text-rose-700' 
                : 'bg-emerald-50 border-emerald-100 text-emerald-700'
            }`}
          >
            {msg.includes('Failed') ? <AlertCircle size={16} /> : <Check size={16} />}
            <span>{msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Stats Info Card */}
      <div className="glass-card p-6 rounded-2xl border border-white/20 shadow-sm space-y-6">
        <div className="flex justify-between items-start gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Building2 size={13} />
              <span>Unit Profile</span>
            </div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">{property.propertyName}</h2>
            <p className="text-sm text-slate-500 flex items-center gap-1.5">
              <MapPin size={13} className="text-slate-400 shrink-0" />
              <span>{property.location}</span>
            </p>
          </div>
          <StatusBadge status={property.status} />
        </div>

        <div className="grid md:grid-cols-2 gap-6 pt-2">
          {/* Rent details specs */}
          <div className="space-y-4">
            <h3 className="font-bold text-slate-700 text-sm flex items-center gap-2 pb-2 border-b border-slate-100/60">
              <DollarSign size={16} className="text-indigo-500" />
              <span>Operational Terms</span>
            </h3>
            
            <div className="space-y-3.5 text-sm">
              <div className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-xs font-medium text-slate-400">Current Status</span>
                <span className="font-bold text-slate-700">{property.status}</span>
              </div>

              <div className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-xs font-medium text-slate-400">Initiation Date</span>
                <div className="flex items-center gap-2">
                  {editingRentStart ? (
                    <div className="flex items-center gap-1">
                      <input 
                        type="date" 
                        value={rentStartDate} 
                        onChange={e => setRentStartDate(e.target.value)}
                        className="rounded-lg outline-none text-xs premium-input p-1.5" 
                      />
                      <button onClick={saveRentStartDate} className="p-1.5 bg-emerald-500 hover:bg-emerald-600 rounded-lg text-white">
                        <Check size={12} />
                      </button>
                      <button onClick={() => setEditingRentStart(false)} className="p-1.5 bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-600">
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-700">{property.rentStartDate ? new Date(property.rentStartDate).toLocaleDateString('en-GB') : '—'}</span>
                      {property.status === 'Rented' && !isReadOnly && (
                        <button onClick={() => setEditingRentStart(true)} className="p-1 hover:bg-slate-100 rounded text-indigo-600" title="Edit Date">
                          <Edit3 size={12} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-xs font-medium text-slate-400">Monthly Value</span>
                <div className="flex items-center gap-2">
                  {editingRent ? (
                    <div className="flex items-center gap-1">
                      <input 
                        type="number" 
                        value={rentPrice} 
                        onChange={e => setRentPrice(e.target.value)}
                        className="w-20 rounded-lg outline-none text-xs premium-input p-1.5" 
                      />
                      <button onClick={saveRentPrice} className="p-1.5 bg-emerald-500 hover:bg-emerald-600 rounded-lg text-white">
                        <Check size={12} />
                      </button>
                      <button onClick={() => setEditingRent(false)} className="p-1.5 bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-600">
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">৳ {formatNumber(property.monthlyRent)}</span>
                      {!isReadOnly && (
                        <button onClick={() => setEditingRent(true)} className="p-1 hover:bg-slate-100 rounded text-indigo-600" title="Edit Rent">
                          <Edit3 size={12} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tenant details specs */}
          <div className="space-y-4">
            <h3 className="font-bold text-slate-700 text-sm flex items-center gap-2 pb-2 border-b border-slate-100/60">
              <UserCheck size={16} className="text-indigo-500" />
              <span>Occupancy Record</span>
            </h3>

            {tenant ? (
              editingTenant ? (
                <div className="space-y-2.5">
                  <input 
                    value={tenantForm.name} 
                    onChange={e => setTenantForm({ ...tenantForm, name: e.target.value })}
                    className="w-full rounded-xl outline-none text-xs premium-input py-2 px-3" 
                    placeholder="Tenant Name" 
                  />
                  <textarea 
                    value={tenantForm.address} 
                    onChange={e => setTenantForm({ ...tenantForm, address: e.target.value })}
                    className="w-full rounded-xl outline-none text-xs premium-input py-2 px-3 resize-none" 
                    placeholder="Address" 
                    rows={2} 
                  />
                  <input 
                    value={tenantForm.mobile} 
                    onChange={e => setTenantForm({ ...tenantForm, mobile: e.target.value })}
                    className="w-full rounded-xl outline-none text-xs premium-input py-2 px-3" 
                    placeholder="Mobile Contact" 
                  />
                  <div className="flex gap-2 pt-1">
                    <button onClick={saveTenant} className="text-xs bg-primary text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition">Save</button>
                    <button onClick={() => setEditingTenant(false)} className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-200 transition">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <span className="text-xs font-medium text-slate-400">Name</span>
                    <span className="font-semibold text-slate-700">{tenant.name}</span>
                  </div>
                  
                  <div className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <span className="text-xs font-medium text-slate-400 flex items-center gap-1"><Home size={12} /> Address</span>
                    <span className="font-semibold text-slate-700 max-w-[180px] truncate" title={tenant.address}>{tenant.address}</span>
                  </div>

                  <div className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <span className="text-xs font-medium text-slate-400 flex items-center gap-1"><Phone size={12} /> Contact</span>
                    <span className="font-semibold text-slate-700">{tenant.mobile}</span>
                  </div>

                  {/* PDFs & NID attachment files */}
                  {(nidUrl || (tenant.documents && tenant.documents.length > 0)) && (
                    <div className="space-y-2 pt-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-0.5">Attachments</span>
                      <div className="grid grid-cols-2 gap-2">
                        {nidUrl && (
                          <a 
                            href={nidUrl} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="flex items-center gap-1.5 text-xs text-indigo-600 bg-indigo-50 border border-indigo-100/40 p-2 rounded-xl hover:bg-indigo-100 transition-colors"
                          >
                            <FileText size={13} />
                            <span className="font-semibold truncate">NID File</span>
                          </a>
                        )}
                        {(tenant.documents || []).map((doc, idx) => (
                          <a 
                            key={doc._id || idx} 
                            href={getFileUrl(doc)} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="flex items-center gap-1.5 text-xs text-indigo-600 bg-indigo-50 border border-indigo-100/40 p-2 rounded-xl hover:bg-indigo-100 transition-colors"
                          >
                            <FileText size={13} />
                            <span className="font-semibold truncate">{doc.originalName || `Document ${idx+1}`}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {!isReadOnly && (
                    <button 
                      onClick={() => setEditingTenant(true)} 
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-indigo-700 pt-1"
                    >
                      <Edit3 size={12} />
                      <span>Edit Tenant</span>
                    </button>
                  )}
                </div>
              )
            ) : (
              <div className="text-center py-6 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                <p className="text-slate-400 text-xs mb-4">No tenant occupies this unit.</p>
                <Link 
                  to={`/properties/${id}/rent`} 
                  className="inline-flex items-center gap-1 text-xs font-semibold bg-primary text-white px-4.5 py-2.5 rounded-xl hover:bg-indigo-700 transition shadow-sm"
                >
                  <UserPlus size={14} />
                  <span>Assign Lease</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Payment records history */}
      <div className="glass-card p-6 rounded-2xl border border-white/20 shadow-sm">
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Calendar size={16} className="text-indigo-500" />
            <span>Rental Payment History</span>
          </h3>
          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200/50 px-2 py-0.5 rounded-md">
            {payments.length} log{payments.length !== 1 ? 's' : ''}
          </span>
        </div>

        {payments.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">
            No rental payments recorded for this property yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-2.5 pr-4">Date</th>
                  <th className="pb-2.5 pr-4">Tenant</th>
                  <th className="pb-2.5 pr-4 text-right">Amount</th>
                  <th className="pb-2.5 px-4 text-center">Month Collected</th>
                  <th className="pb-2.5 pl-4">Notes</th>
                  <th className="pb-2.5 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600 font-medium">
                {payments.map(p => (
                  <tr key={p._id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="py-3.5 pr-4 whitespace-nowrap text-slate-500">
                      {new Date(p.paymentDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-700">{p.tenant?.name || '—'}</td>
                    <td className="py-3.5 pr-4 text-right text-emerald-600 font-extrabold">৳ {formatNumber(p.amount)}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-block text-[11px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100/30 px-2.5 py-0.5 rounded-lg whitespace-nowrap">
                        {formatRentMonth(p.rentMonth)}
                      </span>
                    </td>
                    <td className="py-3.5 pl-4 text-xs text-slate-400 italic max-w-xs truncate">{p.notes || '—'}</td>
                    <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                      <div className="flex justify-end gap-1.5">
                        {!isReadOnly && (
                          <>
                            <button 
                              onClick={() => openEditPayment(p)}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-all"
                              title="Edit Payment"
                            >
                              <Edit3 size={13} />
                            </button>
                            <button 
                              onClick={() => handleDeletePayment(p._id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                              title="Delete Payment"
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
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
