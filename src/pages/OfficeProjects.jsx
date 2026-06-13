import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { formatNumber } from '../utils/files'
import { useAuth } from '../contexts/AuthContext'
import { 
  Briefcase, 
  Plus, 
  Edit3, 
  Trash2, 
  FolderGit2, 
  AlertCircle, 
  Check, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  X
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

function StatusBadge({ status }) {
  const isActive = status === 'active'
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
      isActive
        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50'
        : 'bg-slate-100 text-slate-500 border border-slate-200/50'
    }`}>
      <span className={`w-1 h-1 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
      <span>{isActive ? 'Active' : 'Closed'}</span>
    </span>
  )
}

const EMPTY_FORM = { name: '', description: '', status: 'active' }

export default function OfficeProjects() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const isOffice = user?.role === 'office'
  const canManage = isAdmin || isOffice

  const [projects, setProjects] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const load = useCallback(async () => {
    setFetchLoading(true)
    try {
      const res = await api.get('/office-projects')
      setProjects(Array.isArray(res.data) ? res.data : [])
    } catch {
      setProjects([])
    } finally {
      setFetchLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => setSuccess(null), 3000)
      return () => clearTimeout(t)
    }
  }, [success])

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setError(null)
    setShowForm(false)
  }

  const handleEdit = (project) => {
    setForm({ name: project.name, description: project.description || '', status: project.status })
    setEditingId(project._id)
    setError(null)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      if (editingId) {
        await api.put(`/office-projects/${editingId}`, form)
        setSuccess('Project updated successfully')
      } else {
        await api.post('/office-projects', form)
        setSuccess('Project created successfully')
      }
      resetForm()
      await load()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to save project')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    setLoading(true)
    try {
      await api.delete(`/office-projects/${id}`)
      setSuccess('Project and all its transactions deleted')
      setDeleteConfirm(null)
      await load()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Office Projects</h1>
          <p className="text-sm text-slate-500 mt-1">Group and track transactions under dedicated office projects.</p>
        </div>
        {canManage && (
          <button
            onClick={() => { resetForm(); setShowForm(v => !v) }}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2 rounded-xl hover:from-indigo-700 hover:to-violet-700 transition-all text-sm font-medium shadow-md shadow-indigo-100"
          >
            {showForm && !editingId ? (
              <>
                <X size={15} />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Plus size={15} />
                <span>New Project</span>
              </>
            )}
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

      {/* Form Card */}
      {showForm && canManage && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card border border-white/20 shadow-md p-6 rounded-2xl"
        >
          <h2 className="text-base font-bold mb-4 text-slate-800 flex items-center gap-2">
            <FolderGit2 size={18} className="text-indigo-500" />
            <span>{editingId ? 'Edit Project Specifications' : 'Initialize New Project'}</span>
          </h2>
          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                Project Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Office Renovation 2025"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Status</label>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
              >
                <option value="active">Active</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Description</label>
              <textarea
                rows={2}
                placeholder="Briefly describe the scope of this project..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 resize-none"
              />
            </div>

            <div className="sm:col-span-2 flex gap-3 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition font-medium text-sm shadow-sm shadow-indigo-100"
              >
                {loading ? 'Saving...' : editingId ? 'Update Project' : 'Create Project'}
              </button>
              <button type="button" onClick={resetForm} className="bg-slate-100 text-slate-700 px-4 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm">
                Cancel
              </button>
            </div>
          </form>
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
            <h3 className="font-bold text-slate-800 text-lg mb-1">Delete Project?</h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              This will <span className="font-semibold text-red-600">permanently delete</span> the project and <span className="font-semibold">all its associated ledger entries</span>. This action cannot be reversed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={loading}
                className="flex-1 bg-red-600 text-white py-2.5 rounded-xl hover:bg-red-700 disabled:opacity-50 transition text-sm font-semibold shadow-md shadow-red-100"
              >
                {loading ? 'Deleting...' : 'Delete Everything'}
              </button>
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Projects Grid */}
      {fetchLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-7 h-7 border-3 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400">Loading project records...</p>
          </div>
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-16 bg-white border border-dashed rounded-2xl p-8 max-w-xl mx-auto shadow-sm">
          <div className="p-4 bg-slate-50 rounded-full w-14 h-14 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Briefcase size={26} />
          </div>
          <h3 className="font-bold text-slate-700 text-lg mb-1">No Projects Found</h3>
          <p className="text-sm text-slate-400 mb-5 leading-relaxed">Projects group office operations together for clean ledger statistics.</p>
          {canManage && (
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition shadow-sm"
            >
              <Plus size={15} />
              <span>Create First Project</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(project => {
            const net = Number(project.netBalance || 0)
            const bankNet = Number(project.bankNetBalance || 0)
            const totalTxns = (project.transactionCount || 0) + (project.bankTransactionCount || 0)
            return (
              <motion.div 
                key={project._id} 
                whileHover={{ y: -3 }}
                className="glass-card border border-white/20 rounded-2xl shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <StatusBadge status={project.status} />
                        <span className="text-[10px] text-slate-400 font-bold bg-slate-100/75 border border-slate-200/20 px-2 py-0.5 rounded-full">
                          {totalTxns} total txn{totalTxns !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-800 text-base truncate">{project.name}</h3>
                      {project.description && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{project.description}</p>
                      )}
                    </div>
                  </div>

                  {/* Financial Stats Grid */}
                  <div className="space-y-2.5 my-4 py-3 border-y border-dashed border-slate-100 bg-slate-50/50 rounded-xl px-3 text-[11px]">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                        <span className="font-semibold uppercase tracking-wider text-[10px]">Office Ledger</span>
                        <span className="text-[9px] text-slate-400 bg-slate-100/80 px-1.5 py-0.5 rounded-full">
                          {project.transactionCount || 0} txn{project.transactionCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <span className={`font-bold ${net >= 0 ? 'text-indigo-700' : 'text-rose-600'}`}>
                        {net < 0 ? '-' : ''}৳{formatNumber(Math.abs(net))}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                        <span className="font-semibold uppercase tracking-wider text-[10px]">Bank Ledger</span>
                        <span className="text-[9px] text-slate-400 bg-slate-100/80 px-1.5 py-0.5 rounded-full">
                          {project.bankTransactionCount || 0} txn{project.bankTransactionCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <span className={`font-bold ${bankNet >= 0 ? 'text-violet-700' : 'text-rose-600'}`}>
                        {bankNet < 0 ? '-' : ''}৳{formatNumber(Math.abs(bankNet))}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions Panel */}
                <div>
                  <div className="flex gap-1.5 pt-2 border-t border-slate-100">
                    <Link
                      to={`/office-transactions?project=${project._id}`}
                      className="flex-1 text-center text-[11px] font-semibold bg-indigo-50/80 text-indigo-700 border border-indigo-100/50 hover:bg-indigo-100 hover:text-indigo-800 py-1.5 rounded-lg transition-all"
                    >
                      Office Ledger
                    </Link>
                    <Link
                      to={`/bank-transactions?project=${project._id}`}
                      className="flex-1 text-center text-[11px] font-semibold bg-violet-50/80 text-violet-700 border border-violet-100/50 hover:bg-violet-100 hover:text-violet-800 py-1.5 rounded-lg transition-all"
                    >
                      Bank Ledger
                    </Link>
                    {canManage && (
                      <button
                        onClick={() => handleEdit(project)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                        title="Edit Project"
                      >
                        <Edit3 size={14} />
                      </button>
                    )}
                    {canManage && (
                      <button
                        onClick={() => setDeleteConfirm(project._id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                        title="Delete Project"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  {project.createdBy?.name && (
                    <div className="flex items-center gap-1.5 mt-3 text-[10px] text-slate-400 justify-end font-medium">
                      <span>Managed by:</span>
                      <span className="font-semibold text-slate-500">{project.createdBy.name}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
