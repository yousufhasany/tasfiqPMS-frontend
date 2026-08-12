import React, { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import { 
  Users, 
  Plus, 
  Edit3, 
  Trash2, 
  AlertCircle, 
  Check, 
  X,
  Mail,
  Lock,
  UserCheck
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const EMPTY_FORM = { name: '', email: '', password: '' }

export default function ProjectManagers() {
  const [managers, setManagers] = useState([])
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
      const res = await api.get('/users/managers')
      setManagers(Array.isArray(res.data) ? res.data : [])
    } catch {
      setManagers([])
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

  const handleEdit = (mgr) => {
    setForm({ name: mgr.name, email: mgr.email, password: '' })
    setEditingId(mgr._id)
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
        // Prepare request body, only send password if not empty
        const body = { name: form.name, email: form.email }
        if (form.password) body.password = form.password
        
        await api.put(`/users/managers/${editingId}`, body)
        setSuccess('Project Manager updated successfully')
      } else {
        if (!form.password) {
          setError('Password is required for new managers')
          setLoading(false)
          return
        }
        await api.post('/users/managers', form)
        setSuccess('Project Manager created successfully')
      }
      resetForm()
      await load()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to save manager details')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    setLoading(true)
    try {
      await api.delete(`/users/managers/${id}`)
      setSuccess('Project Manager deleted. Assigned projects have been unassigned.')
      setDeleteConfirm(null)
      await load()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete manager')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Project Managers</h1>
          <p className="text-sm text-slate-500 mt-1">Register and manage dedicated Project Managers for office developments.</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(v => !v) }}
          className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-2 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all text-sm font-medium shadow-md shadow-emerald-100"
        >
          {showForm && !editingId ? (
            <>
              <X size={15} />
              <span>Cancel</span>
            </>
          ) : (
            <>
              <Plus size={15} />
              <span>New Manager</span>
            </>
          )}
        </button>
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
      {showForm && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card border border-white/20 shadow-md p-6 rounded-2xl max-w-2xl"
        >
          <h2 className="text-base font-bold mb-4 text-slate-800 flex items-center gap-2">
            <UserCheck size={18} className="text-emerald-600" />
            <span>{editingId ? 'Edit Manager Specifications' : 'Register New Project Manager'}</span>
          </h2>
          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. John Doe"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  required
                  placeholder="manager@example.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 pl-10 pr-3.5"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                Password {editingId && <span className="text-slate-400 font-normal lowercase">(leave blank to keep existing)</span>}
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  required={!editingId}
                  placeholder={editingId ? "••••••••" : "Create password"}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-xl outline-none text-sm premium-input py-2.5 pl-10 pr-3.5"
                />
              </div>
            </div>

            <div className="sm:col-span-2 flex gap-3 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition font-medium text-sm shadow-sm"
              >
                {loading ? 'Saving...' : editingId ? 'Update Manager' : 'Create Manager'}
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
            <h3 className="font-bold text-slate-800 text-lg mb-1">Delete Project Manager?</h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              This will remove <span className="font-semibold text-slate-750">{managers.find(m => m._id === deleteConfirm)?.name}</span>. They will be immediately unassigned from any projects they manage.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={loading}
                className="flex-1 bg-red-600 text-white py-2.5 rounded-xl hover:bg-red-700 disabled:opacity-50 transition text-sm font-semibold shadow-md shadow-red-100"
              >
                {loading ? 'Deleting...' : 'Delete Manager'}
              </button>
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Managers Table/Grid */}
      {fetchLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-7 h-7 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400">Loading managers records...</p>
          </div>
        </div>
      ) : managers.length === 0 ? (
        <div className="text-center py-16 bg-white border border-dashed rounded-2xl p-8 max-w-xl mx-auto shadow-sm">
          <div className="p-4 bg-slate-50 rounded-full w-14 h-14 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Users size={26} />
          </div>
          <h3 className="font-bold text-slate-700 text-lg mb-1">No Project Managers Registered</h3>
          <p className="text-sm text-slate-400 mb-5 leading-relaxed">Register manager accounts so you can assign them to development projects.</p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-emerald-700 transition shadow-sm"
          >
            <Plus size={15} />
            <span>Add First Manager</span>
          </button>
        </div>
      ) : (
        <div className="glass-card border border-white/20 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Name</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Email</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Registered Date</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {managers.map(mgr => (
                  <tr key={mgr._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{mgr.name}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{mgr.email}</td>
                    <td className="px-6 py-4 text-slate-550 text-xs">
                      {new Date(mgr.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(mgr)}
                          className="p-1.5 text-slate-400 hover:text-emerald-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                          title="Edit Details"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(mgr._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                          title="Delete User"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
