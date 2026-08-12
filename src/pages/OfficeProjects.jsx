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
  X,
  Calendar,
  User,
  Activity,
  Coins,
  History,
  ArrowRight,
  MessageSquare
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
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
      <span>{isActive ? 'Active' : 'Closed'}</span>
    </span>
  )
}

const EMPTY_FORM = { name: '', description: '', status: 'active', startDate: new Date().toISOString().split('T')[0], manager: '' }

export default function OfficeProjects() {
  const { user } = useAuth()
  const isAdmin = user?.role?.toLowerCase() === 'admin' || user?.role?.toLowerCase() === 'admin2'
  const isManager = user?.role?.toLowerCase() === 'manager'

  const [projects, setProjects] = useState([])
  const [managers, setManagers] = useState([]) // for admin selection dropdown
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  // Side Drawer state
  const [activeProject, setActiveProject] = useState(null) // selected project ID
  const [projectDetails, setProjectDetails] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('updates') // 'updates' | 'finance'
  const [projectTxns, setProjectTxns] = useState([]) // transactions for selected project
  const [projectReqs, setProjectReqs] = useState([]) // transaction requests for selected project

  // Side Drawer Forms
  const [updateDesc, setUpdateDesc] = useState('')
  const [updateProgress, setUpdateProgress] = useState(0)
  const [reqForm, setReqForm] = useState({
    paymentType: 'Cash',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  })

  const load = useCallback(async () => {
    setFetchLoading(true)
    try {
      const res = await api.get('/office-projects')
      setProjects(Array.isArray(res.data) ? res.data : [])
      
      if (isAdmin) {
        const mgrRes = await api.get('/users/managers')
        setManagers(Array.isArray(mgrRes.data) ? mgrRes.data : [])
      }
    } catch {
      setProjects([])
    } finally {
      setFetchLoading(false)
    }
  }, [isAdmin])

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
    setForm({ 
      name: project.name, 
      description: project.description || '', 
      status: project.status,
      startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      manager: project.manager?._id || project.manager || ''
    })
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
      const payload = { ...form }
      if (!payload.manager) delete payload.manager // avoid sending empty string

      if (editingId) {
        await api.put(`/office-projects/${editingId}`, payload)
        setSuccess('Project updated successfully')
      } else {
        await api.post('/office-projects', payload)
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
      if (activeProject === id) setActiveProject(null)
      await load()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete project')
    } finally {
      setLoading(false)
    }
  }

  const loadProjectDetails = useCallback(async (projId) => {
    setDetailsLoading(true)
    try {
      const [detailsRes, txnsRes, reqsRes] = await Promise.all([
        api.get(`/office-projects/${projId}`),
        api.get(`/office-transactions?project=${projId}`),
        api.get(`/transaction-requests?project=${projId}`)
      ])
      setProjectDetails(detailsRes.data)
      setUpdateProgress(detailsRes.data.progress || 0)
      setProjectTxns(txnsRes.data || [])
      setProjectReqs(reqsRes.data || [])
    } catch (err) {
      console.error('Failed to load project details:', err)
    } finally {
      setDetailsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (activeProject) {
      loadProjectDetails(activeProject)
    } else {
      setProjectDetails(null)
      setProjectTxns([])
      setProjectReqs([])
    }
  }, [activeProject, loadProjectDetails])

  // Submit Progress Update
  const handleAddUpdate = async (e) => {
    e.preventDefault()
    if (!updateDesc.trim()) return
    setActionLoading(true)
    try {
      await api.post(`/office-projects/${activeProject}/updates`, {
        description: updateDesc.trim(),
        progress: updateProgress
      })
      setUpdateDesc('')
      setSuccess('Progress log added')
      await loadProjectDetails(activeProject)
      await load() // refresh parent statistics
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to submit progress update')
    } finally {
      setActionLoading(false)
    }
  }

  // Submit Transaction Request from Sidebar
  const handleRequestTransaction = async (e) => {
    e.preventDefault()
    setActionLoading(true)
    try {
      await api.post('/transaction-requests', {
        project: activeProject,
        ...reqForm
      })
      setSuccess('Fund request submitted successfully')
      setReqForm({
        paymentType: 'Cash',
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0]
      })
      await loadProjectDetails(activeProject)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to submit transaction request')
    } finally {
      setActionLoading(false)
    }
  }

  const [actionLoading, setActionLoading] = useState(false)

  return (
    <div className="max-w-7xl mx-auto space-y-6 relative">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Office Projects</h1>
          <p className="text-sm text-slate-500 mt-1">
            {isAdmin 
              ? 'Group and track transactions and manager assignments under dedicated projects.'
              : 'View status, update progress, and request funds for your assigned projects.'}
          </p>
        </div>
        {(isAdmin || isManager) && (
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
            className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-sm flex items-center justify-between shadow-sm z-30 relative"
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
            className="p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-sm flex items-center gap-2 shadow-sm z-30 relative"
          >
            <Check size={16} className="text-emerald-500" />
            <span>{success}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form Card */}
      {showForm && (isAdmin || isManager) && (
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

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={e => setForm({ ...form, startDate: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Assigned Manager</label>
              <select
                value={form.manager}
                onChange={e => setForm({ ...form, manager: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 bg-white cursor-pointer"
              >
                <option value="">-- Assign Manager --</option>
                {managers.map(mgr => (
                  <option key={mgr._id} value={mgr._id}>{mgr.name} ({mgr.email})</option>
                ))}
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
                className="bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition font-medium text-sm shadow-sm"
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
                className="flex-1 bg-red-600 text-white py-2.5 rounded-xl hover:bg-red-700 disabled:opacity-50 transition text-sm font-semibold shadow-md"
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
          <p className="text-sm text-slate-400 mb-5 leading-relaxed">
            {isManager 
              ? 'You are not assigned to any active projects currently.' 
              : 'Projects group office operations together for clean ledger statistics.'}
          </p>
          {isAdmin && (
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
                onClick={() => setActiveProject(project._id)}
                className="glass-card border border-white/20 rounded-2xl shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <StatusBadge status={project.status} />
                        <span className="text-[10px] text-slate-400 font-bold bg-slate-100/75 px-2 py-0.5 rounded-full">
                          {totalTxns} txn{totalTxns !== 1 ? 's' : ''}
                        </span>
                        <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full">
                          {project.progress || 0}% Progress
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
                      </div>
                      <span className={`font-bold ${net >= 0 ? 'text-indigo-700' : 'text-rose-600'}`}>
                        {net < 0 ? '-' : ''}৳{formatNumber(Math.abs(net))}
                      </span>
                    </div>
                    {isAdmin && (
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                          <span className="font-semibold uppercase tracking-wider text-[10px]">Bank Ledger</span>
                        </div>
                        <span className={`font-bold ${bankNet >= 0 ? 'text-violet-700' : 'text-rose-600'}`}>
                          {bankNet < 0 ? '-' : ''}৳{formatNumber(Math.abs(bankNet))}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions Panel */}
                <div onClick={e => e.stopPropagation()}>
                  <div className="flex gap-1.5 pt-2 border-t border-slate-100 items-center justify-between">
                    <button
                      onClick={() => setActiveProject(project._id)}
                      className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                    >
                      <span>Track Details</span>
                      <ArrowRight size={13} />
                    </button>
                    
                    <div className="flex gap-1">
                      {isAdmin && (
                        <button
                          onClick={() => handleEdit(project)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors animate-none"
                          title="Edit Project"
                        >
                          <Edit3 size={14} />
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          onClick={() => setDeleteConfirm(project._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors animate-none"
                          title="Delete Project"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 mt-3 text-[10px] text-slate-400 justify-end font-medium">
                    <span>Manager:</span>
                    <span className="font-semibold text-slate-500">{project.manager?.name || 'Unassigned'}</span>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Slide Drawer for Project Details */}
      <AnimatePresence>
        {activeProject && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveProject(null)}
              className="fixed inset-0 bg-black z-40"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 20, stiffness: 100 }}
              className="fixed top-0 right-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 flex flex-col justify-between border-l border-slate-100 overflow-hidden"
            >
              {detailsLoading || !projectDetails ? (
                <div className="flex flex-col items-center justify-center h-full gap-3">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-slate-500">Retrieving project specifications...</p>
                </div>
              ) : (
                <>
                  {/* Drawer Header */}
                  <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={projectDetails.status} />
                        <span className="text-xs font-bold text-slate-500 bg-white border px-2 py-0.5 rounded-full">
                          {projectDetails.progress || 0}% Complete
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-slate-800">{projectDetails.name}</h2>
                      <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                        <Calendar size={13} />
                        <span>Started: {new Date(projectDetails.startDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                        <span>•</span>
                        <User size={13} />
                        <span>Manager: {projectDetails.manager?.name || 'Unassigned'}</span>
                      </p>
                    </div>
                    <button 
                      onClick={() => setActiveProject(null)}
                      className="p-1.5 hover:bg-slate-200/60 rounded-xl text-slate-450 transition"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Drawer Body (Tabs Selector) */}
                  <div className="flex border-b text-sm font-semibold">
                    <button 
                      onClick={() => setActiveTab('updates')}
                      className={`flex-1 py-3 border-b-2 text-center transition ${
                        activeTab === 'updates' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Progress Logs
                    </button>
                    <button 
                      onClick={() => setActiveTab('finance')}
                      className={`flex-1 py-3 border-b-2 text-center transition ${
                        activeTab === 'finance' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Ledger & Claims
                    </button>
                  </div>

                  {/* Drawer Content */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {activeTab === 'updates' ? (
                      <div className="space-y-6">
                        {/* Add Update Form (Admin or assigned Manager only) */}
                        {(isAdmin || isManager) && (
                          <form onSubmit={handleAddUpdate} className="bg-slate-50/50 p-4 border border-dashed rounded-2xl space-y-3.5">
                            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Log Progress Update</h4>
                            
                            <div className="space-y-2">
                              <div className="flex justify-between text-xs font-medium text-slate-500">
                                <span>Project Completion</span>
                                <span className="font-bold text-primary">{updateProgress}%</span>
                              </div>
                              <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                value={updateProgress}
                                onChange={e => setUpdateProgress(Number(e.target.value))}
                                className="w-full accent-indigo-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                              />
                            </div>

                            <div className="space-y-2">
                              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Work Description</label>
                              <textarea
                                rows={2}
                                required
                                value={updateDesc}
                                onChange={e => setUpdateDesc(e.target.value)}
                                placeholder="State what has been accomplished (e.g. brickwork completed, tiles installed)..."
                                className="w-full rounded-xl outline-none text-xs premium-input p-2.5 resize-none bg-white"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={actionLoading}
                              className="w-full bg-primary text-white py-2 rounded-xl text-xs font-semibold hover:bg-indigo-700 transition"
                            >
                              {actionLoading ? 'Logging...' : 'Post Progress Log'}
                            </button>
                          </form>
                        )}

                        {/* Updates Timeline */}
                        <div className="space-y-4">
                          <h4 className="text-xs font-bold text-slate-750 uppercase tracking-wider flex items-center gap-1.5">
                            <Activity size={14} className="text-indigo-500" />
                            <span>Development History</span>
                          </h4>
                          
                          {projectDetails.updates?.length === 0 ? (
                            <p className="text-xs text-slate-400 text-center py-6 border border-dashed rounded-xl">No progress logs recorded yet.</p>
                          ) : (
                            <div className="relative border-l-2 border-slate-100 pl-4 ml-2 space-y-4 text-xs">
                              {projectDetails.updates.slice().reverse().map((upd, idx) => (
                                <div key={idx} className="relative space-y-1">
                                  {/* Node marker */}
                                  <span className="absolute -left-[23px] top-1.5 w-2.5 h-2.5 bg-indigo-500 rounded-full ring-4 ring-white" />
                                  
                                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
                                    <span>{new Date(upd.date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                    <span className="font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                                      {upd.progress}% progress
                                    </span>
                                  </div>
                                  
                                  <p className="text-slate-700 leading-relaxed font-medium">{upd.description}</p>
                                  
                                  <div className="text-[9px] text-slate-400">
                                    Logged by: <span className="font-bold">{upd.updatedBy?.name || 'Administrator'}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Quick Request form for Managers */}
                        {isManager && (
                          <form onSubmit={handleRequestTransaction} className="bg-slate-50/50 p-4 border border-dashed rounded-2xl space-y-3">
                            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                              <Coins size={14} className="text-indigo-500" />
                              <span>Request Funds</span>
                            </h4>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Type</label>
                                <select 
                                  value={reqForm.paymentType}
                                  onChange={e => setReqForm({ ...reqForm, paymentType: e.target.value })}
                                  className="w-full text-xs rounded-lg border p-2 bg-white"
                                >
                                  <option value="Cash">Cash</option>
                                  <option value="Bank Transfer">Bank Transfer</option>
                                  <option value="Mobile Banking">Mobile Banking</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Amount (BDT)</label>
                                <input
                                  type="number"
                                  min="1"
                                  required
                                  value={reqForm.amount}
                                  onChange={e => setReqForm({ ...reqForm, amount: e.target.value })}
                                  placeholder="Amount"
                                  className="w-full text-xs rounded-lg border p-2 bg-white"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2">
                              <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                                <input
                                  type="text"
                                  required
                                  value={reqForm.description}
                                  onChange={e => setReqForm({ ...reqForm, description: e.target.value })}
                                  placeholder="e.g. cement bags purchase"
                                  className="w-full text-xs rounded-lg border p-2 bg-white"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={actionLoading}
                              className="w-full bg-emerald-600 text-white py-2 rounded-xl text-xs font-semibold hover:bg-emerald-700 transition"
                            >
                              {actionLoading ? 'Submitting...' : 'Submit Request'}
                            </button>
                          </form>
                        )}

                        {/* Recent Requests Claims */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold text-slate-750 uppercase tracking-wider flex items-center gap-1.5">
                            <Coins size={14} className="text-amber-500" />
                            <span>Transaction Requests</span>
                          </h4>

                          {projectReqs.length === 0 ? (
                            <p className="text-xs text-slate-400 text-center py-4 border rounded-xl">No requests filed.</p>
                          ) : (
                            <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                              {projectReqs.map((req, idx) => (
                                <div key={idx} className="border border-slate-100 rounded-xl p-3 bg-white text-xs flex justify-between items-start">
                                  <div className="space-y-1">
                                    <div className="font-semibold text-slate-800">{req.description}</div>
                                    <div className="text-[10px] text-slate-400">
                                      {new Date(req.date).toLocaleDateString()} • {req.paymentType}
                                    </div>
                                    {req.remarks && (
                                      <div className="text-[9px] text-slate-500 bg-slate-50 p-1 rounded">
                                        Remarks: {req.remarks}
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-right space-y-1">
                                    <div className="font-bold text-slate-700">৳ {formatNumber(req.amount)}</div>
                                    <div>
                                      {req.status === 'Approved' && (
                                        <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Approved</span>
                                      )}
                                      {req.status === 'Rejected' && (
                                        <span className="text-[9px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">Rejected</span>
                                      )}
                                      {req.status === 'Pending' && (
                                        <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Pending</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Approved Ledger Actions */}
                        <div className="space-y-3 pt-2">
                          <h4 className="text-xs font-bold text-slate-750 uppercase tracking-wider flex items-center gap-1.5">
                            <History size={14} className="text-indigo-500" />
                            <span>Approved Office Ledger History</span>
                          </h4>

                          {projectTxns.length === 0 ? (
                            <p className="text-xs text-slate-400 text-center py-4 border rounded-xl">No ledger records approved yet.</p>
                          ) : (
                            <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                              {projectTxns.map((txn, idx) => (
                                <div key={idx} className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 text-xs flex justify-between items-center">
                                  <div className="space-y-0.5">
                                    <div className="font-semibold text-slate-700">{txn.details}</div>
                                    <div className="text-[10px] text-slate-400">{new Date(txn.date).toLocaleDateString()}</div>
                                  </div>
                                  <div className="text-right font-bold text-rose-600">
                                    - ৳ {formatNumber(txn.debit || 0)}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Drawer Footer */}
                  <div className="p-4 border-t bg-slate-50/30 text-center text-[10px] text-slate-400">
                    Project specifications & documents are locked automatically for auditing.
                  </div>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
