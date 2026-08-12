import React, { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  Coins, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Check, 
  X,
  FileText,
  Calendar,
  DollarSign,
  User,
  MessageSquare,
  Edit3,
  Trash2
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatNumber } from '../utils/files'

const EMPTY_REQUEST_FORM = {
  project: '',
  paymentType: 'Cash',
  amount: '',
  description: '',
  date: new Date().toISOString().split('T')[0]
}

export default function TransactionRequests() {
  const { user } = useAuth()
  const isAdmin = user?.role?.toLowerCase() === 'admin' || user?.role?.toLowerCase() === 'admin2'
  const isManager = user?.role?.toLowerCase() === 'manager'

  const [requests, setRequests] = useState([])
  const [projects, setProjects] = useState([]) // manager's assigned projects
  const [fetchLoading, setFetchLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Form states
  const [showFormModal, setShowFormModal] = useState(false)
  const [form, setForm] = useState(EMPTY_REQUEST_FORM)

  // Edit states
  const [editingRequest, setEditingRequest] = useState(null)
  const [editForm, setEditForm] = useState(EMPTY_REQUEST_FORM)
  const [editSourceType, setEditSourceType] = useState('Bank')
  const [editSourceId, setEditSourceId] = useState('')
  const [editAllowNegative, setEditAllowNegative] = useState(false)
  const [editRemarks, setEditRemarks] = useState('')

  // Action states (Approve / Reject modal)
  const [actionModal, setActionModal] = useState(null) // { type: 'approve' | 'reject', requestId: string }
  const [remarks, setRemarks] = useState('')
  const [sourceType, setSourceType] = useState('Bank')
  const [sourceId, setSourceId] = useState('')
  const [allowNegative, setAllowNegative] = useState(false)
  const [bankAccounts, setBankAccounts] = useState([])
  const [loans, setLoans] = useState([])

  const loadRequests = useCallback(async () => {
    try {
      const res = await api.get('/transaction-requests')
      setRequests(Array.isArray(res.data) ? res.data : [])
    } catch {
      setRequests([])
    }
  }, [])

  const loadProjects = useCallback(async () => {
    try {
      const res = await api.get('/office-projects')
      setProjects(Array.isArray(res.data) ? res.data : [])
      if (res.data && res.data.length > 0) {
        setForm(f => ({ ...f, project: res.data[0]._id }))
      }
    } catch {
      setProjects([])
    }
  }, [])

  const loadSources = useCallback(async () => {
    if (!isAdmin) return
    try {
      const [banksRes, loansRes] = await Promise.all([
        api.get('/bank-accounts'),
        api.get('/fund-sources/loans')
      ])
      setBankAccounts(Array.isArray(banksRes.data) ? banksRes.data : [])
      setLoans(loansRes.data && Array.isArray(loansRes.data.loans) ? loansRes.data.loans : [])
    } catch (err) {
      console.error('Failed to load bank accounts or loans', err)
    }
  }, [isAdmin])

  const init = useCallback(async () => {
    setFetchLoading(true)
    const promises = [loadRequests(), loadProjects()]
    if (isAdmin) {
      promises.push(loadSources())
    }
    await Promise.all(promises)
    setFetchLoading(false)
  }, [loadRequests, loadProjects, loadSources, isAdmin])

  useEffect(() => { init() }, [init])

  useEffect(() => {
    if (sourceType === 'Bank') {
      setSourceId(bankAccounts[0]?._id || '')
    } else if (sourceType === 'Loan') {
      setSourceId(loans.filter(l => l.status !== 'Paid')[0]?._id || '')
    } else {
      setSourceId('')
    }
  }, [sourceType, bankAccounts, loans])

  useEffect(() => {
    if (editSourceType === 'Bank') {
      setEditSourceId(bankAccounts[0]?._id || '')
    } else if (editSourceType === 'Loan') {
      setEditSourceId(loans.filter(l => l.status !== 'Paid')[0]?._id || '')
    } else {
      setEditSourceId('')
    }
  }, [editSourceType, bankAccounts, loans])

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => setSuccess(null), 3000)
      return () => clearTimeout(t)
    }
  }, [success])

  const handleCreateRequest = async (e) => {
    e.preventDefault()
    if (!form.project) {
      setError('Please select a project')
      return
    }
    setActionLoading(true)
    setError(null)
    try {
      await api.post('/transaction-requests', form)
      setSuccess('Transaction request submitted successfully')
      setForm({ ...EMPTY_REQUEST_FORM, project: projects[0]?._id || '' })
      setShowFormModal(false)
      await loadRequests()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to submit request')
    } finally {
      setActionLoading(false)
    }
  }

  const handleAction = async (e) => {
    e.preventDefault()
    if (!actionModal) return
    setActionLoading(true)
    setError(null)
    const { type, requestId } = actionModal
    try {
      const endpoint = `/transaction-requests/${requestId}/${type}`
      const payload = type === 'approve'
        ? { remarks, sourceType, sourceId, allowNegative }
        : { remarks }
      await api.put(endpoint, payload)
      setSuccess(`Request successfully ${type}d`)
      setActionModal(null)
      setRemarks('')
      setSourceType('Bank')
      setAllowNegative(false)
      await loadRequests()
      if (isAdmin) {
        await loadSources()
      }
    } catch (err) {
      setError(err.response?.data?.msg || `Failed to ${type} request`)
    } finally {
      setActionLoading(false)
    }
  }

  const handleEditClick = (req) => {
    setEditingRequest(req)
    setEditForm({
      project: req.project?._id || req.project || '',
      paymentType: req.paymentType || 'Cash',
      amount: req.amount || '',
      description: req.description || '',
      date: req.date ? new Date(req.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      status: req.status || 'Pending'
    })
    setEditSourceType(req.sourceType || 'Bank')
    setEditSourceId(req.bankAccount || req.loan || '')
    setEditAllowNegative(req.allowNegative || false)
    setEditRemarks(req.remarks || '')
  }

  const handleUpdateSubmit = async (e) => {
    e.preventDefault()
    if (!editingRequest) return
    setActionLoading(true)
    setError(null)
    try {
      const payload = {
        ...editForm,
        sourceType: editSourceType,
        sourceId: editSourceId,
        allowNegative: editAllowNegative,
        remarks: editRemarks
      }
      await api.put(`/transaction-requests/${editingRequest._id}`, payload)
      setSuccess('Transaction request updated successfully')
      setEditingRequest(null)
      await loadRequests()
      if (isAdmin) {
        await loadSources()
      }
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to update request')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeleteRequest = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction request? If it was approved, this will revert all ledger and source balance updates.')) return
    setActionLoading(true)
    setError(null)
    try {
      await api.delete(`/transaction-requests/${id}`)
      setSuccess('Transaction request deleted successfully')
      await loadRequests()
      if (isAdmin) {
        await loadSources()
      }
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete request')
    } finally {
      setActionLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/50">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Approved
          </span>
        )
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/50">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Rejected
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/50">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            Pending
          </span>
        )
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Transaction Requests</h1>
          <p className="text-sm text-slate-500 mt-1">
            {isAdmin 
              ? 'Review, approve, and record transaction claims submitted by project managers.'
              : 'Submit and view transaction requests for your assigned projects.'}
          </p>
        </div>
        {isManager && projects.length > 0 && (
          <button
            onClick={() => setShowFormModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2 rounded-xl hover:from-indigo-700 hover:to-violet-700 transition-all text-sm font-medium shadow-md shadow-indigo-100"
          >
            <Plus size={15} />
            <span>New Request</span>
          </button>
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

      {/* Requests List */}
      {fetchLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-7 h-7 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400">Loading requests...</p>
          </div>
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-16 bg-white border border-dashed rounded-2xl p-8 max-w-xl mx-auto shadow-sm">
          <div className="p-4 bg-slate-50 rounded-full w-14 h-14 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Coins size={26} />
          </div>
          <h3 className="font-bold text-slate-700 text-lg mb-1">No Transaction Requests</h3>
          <p className="text-sm text-slate-400 mb-5 leading-relaxed">
            {isAdmin 
              ? 'Requests submitted by project managers for funding will appear here.'
              : 'You have not submitted any transaction requests yet.'}
          </p>
          {isManager && projects.length > 0 ? (
            <button
              onClick={() => setShowFormModal(true)}
              className="inline-flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition shadow-sm"
            >
              <Plus size={15} />
              <span>Submit First Request</span>
            </button>
          ) : isManager && (
            <p className="text-xs text-rose-500 bg-rose-50 p-2 rounded-lg font-medium inline-block">
              ⚠️ You cannot submit requests because you have no assigned projects.
            </p>
          )}
        </div>
      ) : (
        <div className="glass-card border border-white/20 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Project</th>
                  {isAdmin && <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Requested By</th>}
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Details</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Payment</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Amount</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                  {isAdmin && <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map(req => (
                  <tr key={req._id} className="hover:bg-slate-50/50 transition-colors text-sm">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{req.project?.name || 'Deleted Project'}</div>
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-slate-650">
                        <div className="flex items-center gap-1.5">
                          <User size={13} className="text-slate-400" />
                          <span className="font-medium text-xs">{req.manager?.name || 'Unknown Manager'}</span>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <div className="text-slate-700 max-w-xs truncate" title={req.description}>
                        {req.description}
                      </div>
                      {req.remarks && (
                        <div className="text-[11px] text-slate-500 mt-1 flex items-start gap-1 bg-slate-50 p-1 rounded border border-slate-100">
                          <MessageSquare size={10} className="mt-0.5 text-indigo-400 shrink-0" />
                          <span>Remarks: {req.remarks}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {new Date(req.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 font-medium">
                      {req.paymentType}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800">
                      ৳ {formatNumber(req.amount)}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(req.status)}
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {req.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => setActionModal({ type: 'approve', requestId: req._id })}
                                className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => setActionModal({ type: 'reject', requestId: req._id })}
                                className="px-2.5 py-1 text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg transition"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleEditClick(req)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 rounded-lg transition"
                            title="Edit Request"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteRequest(req._id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg transition"
                            title="Delete Request"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Request Modal */}
      {showFormModal && isManager && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 max-w-lg w-full"
          >
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <Coins size={18} className="text-indigo-500" />
                <span>Submit Transaction Request</span>
              </h3>
              <button onClick={() => setShowFormModal(false)} className="text-slate-450 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleCreateRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Assigned Project</label>
                <select
                  value={form.project}
                  onChange={e => setForm({ ...form, project: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                  required
                >
                  {projects.map(p => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Payment Type</label>
                  <select
                    value={form.paymentType}
                    onChange={e => setForm({ ...form, paymentType: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Mobile Banking">Mobile Banking</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Amount (BDT)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="e.g. 5000"
                    value={form.amount}
                    onChange={e => setForm({ ...form, amount: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Request Date</label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Explain what this request is for (e.g. purchasing concrete, labor wage payment)..."
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition text-sm font-semibold shadow-md"
                >
                  {actionLoading ? 'Submitting...' : 'Submit Request'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowFormModal(false)}
                  className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Approve / Reject Modal */}
      {actionModal && isAdmin && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 max-w-md w-full"
          >
            <h3 className="font-bold text-slate-800 text-lg mb-1 capitalize">
              {actionModal.type} Transaction Request?
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              {actionModal.type === 'approve' 
                ? 'Approving will immediately create an Office Transaction debit entry and update project balances.'
                : 'Rejecting will set the status of this request to Rejected.'}
            </p>

            <form onSubmit={handleAction} className="space-y-4">
              {actionModal.type === 'approve' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Funding Source Type
                    </label>
                    <select
                      value={sourceType}
                      onChange={e => setSourceType(e.target.value)}
                      className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                      required
                    >
                      <option value="Bank">Bank Account</option>
                      <option value="Cash">Cash in Hand</option>
                      <option value="Loan">Loan</option>
                    </select>
                  </div>

                  {sourceType === 'Bank' && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                        Select Bank Account
                      </label>
                      <select
                        value={sourceId}
                        onChange={e => setSourceId(e.target.value)}
                        className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                        required
                      >
                        <option value="" disabled>-- Choose a Bank Account --</option>
                        {bankAccounts.map(b => (
                          <option key={b._id} value={b._id}>
                            {b.bankName} - {b.accountName} (Bal: ৳{formatNumber(b.currentBalance)})
                          </option>
                        ))}
                      </select>
                      {bankAccounts.length === 0 && (
                        <p className="text-xs text-rose-500 mt-1 font-medium">⚠️ No bank accounts found. Please add one first.</p>
                      )}
                    </div>
                  )}

                  {sourceType === 'Loan' && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                        Select Loan Source
                      </label>
                      <select
                        value={sourceId}
                        onChange={e => setSourceId(e.target.value)}
                        className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                        required
                      >
                        <option value="" disabled>-- Choose a Loan --</option>
                        {loans.filter(l => l.status !== 'Paid').map(l => (
                          <option key={l._id} value={l._id}>
                            {l.lenderName} (Bal: ৳{formatNumber(l.currentBalance)})
                          </option>
                        ))}
                      </select>
                      {loans.filter(l => l.status !== 'Paid').length === 0 && (
                        <p className="text-xs text-rose-500 mt-1 font-medium">⚠️ No unpaid loans found. Please add one first.</p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      id="allowNegative"
                      checked={allowNegative}
                      onChange={e => setAllowNegative(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="allowNegative" className="text-xs font-medium text-slate-700 cursor-pointer select-none">
                      Allow negative balance (overdraft)
                    </label>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Remarks <span className="text-slate-400 font-normal lowercase">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Add comments or details regarding this decision..."
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={actionLoading}
                  className={`flex-1 text-white py-2.5 rounded-xl transition text-sm font-semibold shadow-md ${
                    actionModal.type === 'approve' 
                      ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' 
                      : 'bg-rose-600 hover:bg-rose-700 shadow-rose-100'
                  }`}
                >
                  {actionLoading 
                    ? 'Processing...' 
                    : (actionModal.type === 'approve' ? 'Confirm Approval' : 'Confirm Rejection')}
                </button>
                <button 
                  type="button" 
                  onClick={() => { 
                    setActionModal(null); 
                    setRemarks(''); 
                    setSourceType('Bank');
                    setAllowNegative(false);
                  }} 
                  className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit Request Modal */}
      {editingRequest && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <Edit3 size={18} className="text-indigo-500" />
                <span>Edit Transaction Request</span>
              </h3>
              <button onClick={() => setEditingRequest(null)} className="text-slate-450 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Project</label>
                <select
                  value={editForm.project}
                  onChange={e => setEditForm({ ...editForm, project: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                  required
                >
                  <option value="" disabled>-- Select Project --</option>
                  {projects.map(p => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Payment Type</label>
                  <select
                    value={editForm.paymentType}
                    onChange={e => setEditForm({ ...editForm, paymentType: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Mobile Banking">Mobile Banking</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Amount (BDT)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Amount"
                    value={editForm.amount}
                    onChange={e => setEditForm({ ...editForm, amount: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Request Date</label>
                  <input
                    type="date"
                    required
                    value={editForm.date}
                    onChange={e => setEditForm({ ...editForm, date: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Status</label>
                  <select
                    value={editForm.status}
                    onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Description</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Description..."
                  value={editForm.description}
                  onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 resize-none"
                />
              </div>

              {editForm.status === 'Approved' && (
                <div className="p-4 bg-slate-50 border rounded-xl space-y-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Approved Funding Source Details</h4>
                  
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Funding Source Type
                    </label>
                    <select
                      value={editSourceType}
                      onChange={e => setEditSourceType(e.target.value)}
                      className="w-full rounded-xl outline-none text-sm premium-input py-2 px-3 bg-white cursor-pointer border"
                      required
                    >
                      <option value="Bank">Bank Account</option>
                      <option value="Cash">Cash in Hand</option>
                      <option value="Loan">Loan</option>
                    </select>
                  </div>

                  {editSourceType === 'Bank' && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                        Select Bank Account
                      </label>
                      <select
                        value={editSourceId}
                        onChange={e => setEditSourceId(e.target.value)}
                        className="w-full rounded-xl outline-none text-sm premium-input py-2 px-3 bg-white cursor-pointer border"
                        required
                      >
                        <option value="" disabled>-- Choose a Bank Account --</option>
                        {bankAccounts.map(b => (
                          <option key={b._id} value={b._id}>
                            {b.bankName} - {b.accountName} (Bal: ৳{formatNumber(b.currentBalance)})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {editSourceType === 'Loan' && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                        Select Loan Source
                      </label>
                      <select
                        value={editSourceId}
                        onChange={e => setEditSourceId(e.target.value)}
                        className="w-full rounded-xl outline-none text-sm premium-input py-2 px-3 bg-white cursor-pointer border"
                        required
                      >
                        <option value="" disabled>-- Choose a Loan --</option>
                        {loans.filter(l => l.status !== 'Paid').map(l => (
                          <option key={l._id} value={l._id}>
                            {l.lenderName} (Bal: ৳{formatNumber(l.currentBalance)})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      id="editAllowNegative"
                      checked={editAllowNegative}
                      onChange={e => setEditAllowNegative(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="editAllowNegative" className="text-xs font-medium text-slate-700 cursor-pointer select-none">
                      Allow negative balance (overdraft)
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Admin Remarks
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Remarks regarding this decision..."
                      value={editRemarks}
                      onChange={e => setEditRemarks(e.target.value)}
                      className="w-full rounded-xl outline-none text-sm premium-input py-2 px-3 resize-none bg-white border"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition text-sm font-semibold shadow-md"
                >
                  {actionLoading ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setEditingRequest(null)}
                  className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold"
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
