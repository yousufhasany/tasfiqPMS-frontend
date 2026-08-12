import React, { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  Receipt, 
  Plus, 
  Trash2, 
  Download, 
  AlertCircle, 
  Calendar, 
  DollarSign, 
  Search, 
  FileText, 
  Check, 
  X,
  CreditCard,
  Tag,
  Edit3
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatNumber } from '../utils/files'

const CATEGORIES = [
  'Materials',
  'Labor',
  'Fuel',
  'Utilities',
  'Transport',
  'Food & Lodging',
  'Equipment Rental',
  'Others'
]

const PAYMENT_METHODS = [
  'Cash',
  'Bank Transfer',
  'Cheque',
  'Mobile Banking'
]

export default function ProjectExpenses() {
  const { user } = useAuth()
  const isAdmin = user?.role?.toLowerCase() === 'admin' || user?.role?.toLowerCase() === 'admin2'
  const isManager = user?.role?.toLowerCase() === 'manager'

  const [projects, setProjects] = useState([])
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Filters
  const [projectFilter, setProjectFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  // Form state
  const [selectedProject, setSelectedProject] = useState('')
  const [category, setCategory] = useState('Materials')
  const [amount, setAmount] = useState('')
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0])
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [description, setDescription] = useState('')
  const [attachment, setAttachment] = useState(null)
  const [attachmentName, setAttachmentName] = useState('')

  // Edit states
  const [editingExpense, setEditingExpense] = useState(null)
  const [editProject, setEditProject] = useState('')
  const [editCategory, setEditCategory] = useState('Materials')
  const [editAmount, setEditAmount] = useState('')
  const [editExpenseDate, setEditExpenseDate] = useState('')
  const [editPaymentMethod, setEditPaymentMethod] = useState('Cash')
  const [editDescription, setEditDescription] = useState('')
  const [editAttachment, setEditAttachment] = useState(null)
  const [editAttachmentName, setEditAttachmentName] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [projRes, expRes] = await Promise.all([
        api.get('/office-projects'),
        api.get('/project-expenses')
      ])
      
      const activeProjects = (projRes.data || []).filter(p => p.status === 'active')
      setProjects(activeProjects)
      setExpenses(Array.isArray(expRes.data) ? expRes.data : [])

      if (activeProjects.length > 0) {
        setSelectedProject(activeProjects[0]._id)
      }
    } catch (err) {
      console.error(err)
      setError('Failed to load project expenses data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => setSuccess(null), 3000)
      return () => clearTimeout(t)
    }
  }, [success])

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File size cannot exceed 10MB')
        return
      }
      setAttachment(file)
      setAttachmentName(file.name)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedProject) {
      setError('Please select a project')
      return
    }

    const proj = projects.find(p => p._id === selectedProject)
    const currentBalance = proj ? proj.netBalance : 0
    if (Number(amount) > currentBalance) {
      setError(`Insufficient project budget. Available: ৳${formatNumber(currentBalance)}`)
      return
    }

    setSubmitLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('project', selectedProject)
      formData.append('category', category)
      formData.append('amount', amount)
      formData.append('expenseDate', expenseDate)
      formData.append('paymentMethod', paymentMethod)
      formData.append('description', description)
      if (attachment) {
        formData.append('attachment', attachment)
      }

      await api.post('/project-expenses', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      setSuccess('Project daily expense logged successfully')
      // Reset form
      setAmount('')
      setDescription('')
      setAttachment(null)
      setAttachmentName('')
      
      // Reload everything to get updated project balances and expense history
      await loadData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to log project expense')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense record? This will revert the project balance ledger entry.')) return
    setError(null)
    try {
      await api.delete(`/project-expenses/${id}`)
      setSuccess('Expense record deleted successfully')
      await loadData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete expense record')
    }
  }

  const handleEditClick = (exp) => {
    setEditingExpense(exp)
    setEditProject(exp.project?._id || exp.project || '')
    setEditCategory(exp.category)
    setEditAmount(exp.amount)
    setEditExpenseDate(exp.expenseDate ? new Date(exp.expenseDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0])
    setEditPaymentMethod(exp.paymentMethod)
    setEditDescription(exp.description)
    setEditAttachment(null)
    setEditAttachmentName(exp.attachment?.originalName || '')
  }

  const handleEditFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File size cannot exceed 10MB')
        return
      }
      setEditAttachment(file)
      setEditAttachmentName(file.name)
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    if (!editingExpense) return
    setSubmitLoading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('project', editProject)
      formData.append('category', editCategory)
      formData.append('amount', editAmount)
      formData.append('expenseDate', editExpenseDate)
      formData.append('paymentMethod', editPaymentMethod)
      formData.append('description', editDescription)
      if (editAttachment) {
        formData.append('attachment', editAttachment)
      }

      await api.put(`/project-expenses/${editingExpense._id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      setSuccess('Project daily expense updated successfully')
      setEditingExpense(null)
      await loadData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to update project expense')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleDownloadAttachment = async (expenseId, filename) => {
    try {
      setError(null)
      const res = await api.get(`/project-expenses/${expenseId}/attachment`, {
        responseType: 'blob'
      })
      const blob = new Blob([res.data], { type: res.headers['content-type'] })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename || 'receipt')
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError('Failed to view/download receipt attachment')
    }
  }

  // Filter and Search logic
  const filteredExpenses = expenses.filter(exp => {
    const matchesProject = projectFilter ? exp.project?._id === projectFilter : true
    const matchesSearch = searchQuery 
      ? exp.category.toLowerCase().includes(searchQuery.toLowerCase()) || 
        exp.description.toLowerCase().includes(searchQuery.toLowerCase())
      : true
    return matchesProject && matchesSearch
  })

  // Get active selected project balance
  const activeProj = projects.find(p => p._id === selectedProject)
  const activeBalance = activeProj ? activeProj.netBalance : 0
  const isOverBudget = Number(amount) > activeBalance

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading daily expenses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Project Daily Expenses</h1>
        <p className="text-sm text-slate-500 mt-1">
          Log and monitor day-to-day expenditures for active office projects.
        </p>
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
            <button onClick={() => setError(null)} className="text-rose-450 hover:text-rose-600">✕</button>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Log Expense Form */}
        <div className="lg:col-span-1">
          <div className="glass-card border border-white/20 rounded-2xl shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b">
              <Receipt className="text-indigo-600" size={20} />
              <h2 className="font-bold text-slate-800 text-lg">Log New Expense</h2>
            </div>

            {projects.length === 0 ? (
              <div className="p-4 bg-amber-50 border border-amber-100 text-amber-800 rounded-xl text-xs font-medium">
                ⚠️ No active projects assigned to you. You cannot log expenses.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Project</label>
                  <select
                    value={selectedProject}
                    onChange={e => setSelectedProject(e.target.value)}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                    required
                  >
                    {projects.map(p => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  {activeProj && (
                    <div className="flex items-center justify-between mt-1 px-1">
                      <span className="text-[11px] text-slate-500">Available Budget:</span>
                      <span className={`text-xs font-bold ${activeBalance <= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        ৳{formatNumber(activeBalance)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Category</label>
                    <select
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                      className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                      required
                    >
                      {CATEGORIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={e => setPaymentMethod(e.target.value)}
                      className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
                      required
                    >
                      {PAYMENT_METHODS.map(pm => (
                        <option key={pm} value={pm}>{pm}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Amount (BDT)</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        placeholder="0.00"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        className={`w-full rounded-xl outline-none text-sm premium-input py-2.5 pl-7 pr-3 ${
                          isOverBudget ? 'border-rose-300 focus:border-rose-500' : ''
                        }`}
                        required
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">৳</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Expense Date</label>
                    <input
                      type="date"
                      value={expenseDate}
                      onChange={e => setExpenseDate(e.target.value)}
                      className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                      required
                    />
                  </div>
                </div>

                {isOverBudget && (
                  <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-[11px] font-medium flex items-start gap-1.5">
                    <AlertCircle size={14} className="shrink-0 mt-0.5" />
                    <span>Warning: Requested amount exceeds the current project budget of ৳{formatNumber(activeBalance)}.</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Description</label>
                  <textarea
                    rows={2}
                    placeholder="Provide details about this expense..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Receipt Attachment <span className="text-slate-400 font-normal">(PDF/Image)</span>
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-4 pb-4 border border-dashed border-slate-350 rounded-xl hover:border-slate-400 transition-colors cursor-pointer relative bg-slate-50/50">
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    />
                    <div className="space-y-1 text-center">
                      <FileText className="mx-auto h-8 w-8 text-slate-400" />
                      <div className="text-xs text-slate-500">
                        {attachmentName ? (
                          <span className="font-semibold text-indigo-600 truncate max-w-[200px] block">{attachmentName}</span>
                        ) : (
                          <span>Upload a file or drag and drop</span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-450">PNG, JPG, PDF up to 10MB</p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitLoading || isOverBudget}
                  className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-2.5 rounded-xl hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm font-semibold shadow-md shadow-indigo-100"
                >
                  {submitLoading ? 'Saving...' : 'Save Expense'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Expense History */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card border border-white/20 rounded-2xl shadow-sm p-6">
            {/* Filter controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="font-bold text-slate-800 text-lg flex items-center gap-1.5">
                <span>Expense Ledger History</span>
                <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">
                  {filteredExpenses.length} records
                </span>
              </h2>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <input
                    type="text"
                    placeholder="Search ledger..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-8 pr-3.5 py-1.5 text-xs rounded-xl outline-none border border-slate-200/85 bg-white w-full sm:w-44 focus:border-indigo-500 transition-colors"
                  />
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
                </div>

                <select
                  value={projectFilter}
                  onChange={e => setProjectFilter(e.target.value)}
                  className="py-1.5 px-2.5 text-xs rounded-xl outline-none border border-slate-200/85 bg-white focus:border-indigo-500 transition-colors"
                >
                  <option value="">All Projects</option>
                  {projects.map(p => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredExpenses.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Receipt className="mx-auto mb-2 text-slate-300" size={36} />
                <p className="text-sm font-medium">No expenses logged yet</p>
                <p className="text-xs text-slate-450 mt-1">Expenses logged will show up here.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-3">Date / Project</th>
                      <th className="py-3 px-3">Category / Details</th>
                      <th className="py-3 px-3">Payment</th>
                      <th className="py-3 px-3 text-right">Amount</th>
                      <th className="py-3 px-3 text-center">Receipt</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredExpenses.map(exp => {
                      const canDelete = isAdmin

                      return (
                        <tr key={exp._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="font-semibold text-slate-700">{new Date(exp.expenseDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{exp.project?.name || 'Deleted Project'}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-1">
                              <Tag size={10} className="text-indigo-500" />
                              <span className="font-semibold text-slate-800">{exp.category}</span>
                            </div>
                            <div className="text-slate-500 max-w-xs truncate mt-0.5" title={exp.description}>
                              {exp.description}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-1 text-slate-600 font-medium">
                              <CreditCard size={11} className="text-slate-450" />
                              <span>{exp.paymentMethod}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-slate-800 whitespace-nowrap">
                            ৳ {formatNumber(exp.amount)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {exp.attachment && exp.attachment.originalName ? (
                              <button
                                onClick={() => handleDownloadAttachment(exp._id, exp.attachment.originalName)}
                                className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-md font-semibold transition"
                                title={exp.attachment.originalName}
                              >
                                <Download size={11} />
                                <span>Get</span>
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400">None</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {canDelete && (
                                <>
                                  <button
                                    onClick={() => handleEditClick(exp)}
                                    className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-55 rounded-md transition"
                                    title="Edit expense record"
                                  >
                                    <Edit3 size={13} />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(exp._id)}
                                    className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-md transition"
                                    title="Delete expense record"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </>
                              )}
                              {!canDelete && (
                                <span className="text-[10px] text-slate-400" title="Only record owners or admins can edit/delete">Locked</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Daily Expense Modal */}
      {editingExpense && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <Edit3 size={18} className="text-indigo-500" />
                <span>Edit Daily Expense</span>
              </h3>
              <button onClick={() => setEditingExpense(null)} className="text-slate-450 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Project</label>
                <select
                  value={editProject}
                  onChange={e => setEditProject(e.target.value)}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer border"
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
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Category</label>
                  <select
                    value={editCategory}
                    onChange={e => setEditCategory(e.target.value)}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer border"
                    required
                  >
                    {CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Payment Method</label>
                  <select
                    value={editPaymentMethod}
                    onChange={e => setEditPaymentMethod(e.target.value)}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer border"
                    required
                  >
                    {PAYMENT_METHODS.map(pm => (
                      <option key={pm} value={pm}>{pm}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Amount (BDT)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Amount"
                    value={editAmount}
                    onChange={e => setEditAmount(e.target.value)}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 border"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Expense Date</label>
                  <input
                    type="date"
                    required
                    value={editExpenseDate}
                    onChange={e => setEditExpenseDate(e.target.value)}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 border"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Description</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Description..."
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 resize-none border"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Receipt Attachment <span className="text-slate-400 font-normal">(PDF/Image)</span>
                </label>
                <div className="mt-1 flex justify-center px-6 pt-4 pb-4 border border-dashed border-slate-350 rounded-xl hover:border-slate-400 transition-colors cursor-pointer relative bg-slate-50/50">
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleEditFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  />
                  <div className="space-y-1 text-center">
                    <FileText className="mx-auto h-8 w-8 text-slate-400" />
                    <div className="text-xs text-slate-500">
                      {editAttachmentName ? (
                        <span className="font-semibold text-indigo-600 truncate max-w-[200px] block">{editAttachmentName}</span>
                      ) : (
                        <span>Upload new file or drag and drop</span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-455">PNG, JPG, PDF up to 10MB</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition text-sm font-semibold shadow-md"
                >
                  {submitLoading ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setEditingExpense(null)}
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
