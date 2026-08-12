import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import StatusBadge from '../components/StatusBadge'
import { formatNumber } from '../utils/files'
import { 
  Building2, 
  MapPin, 
  Plus, 
  RefreshCw, 
  Edit3, 
  Trash2, 
  Eye, 
  UserPlus, 
  X, 
  AlertCircle, 
  Search,
  DollarSign
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const EMPTY_EDIT = { propertyName: '', location: '', monthlyRent: '' }

export default function Properties() {
  const { user } = useAuth()
  const isReadOnly = user?.role?.toLowerCase() === 'manager'
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  // Delete state
  const [deleting, setDeleting] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [deleteError, setDeleteError] = useState(null)

  // Edit state
  const [editModal, setEditModal] = useState(null)
  const [editForm, setEditForm] = useState(EMPTY_EDIT)
  const [saving, setSaving] = useState(false)
  const [editError, setEditError] = useState(null)

  const load = () => {
    setLoading(true)
    setFetchError(null)
    const params = filter !== 'All' ? { status: filter } : {}
    api.get('/properties', { params })
      .then(r => { setItems(Array.isArray(r.data) ? r.data : []); setFetchError(null) })
      .catch(err => { setItems([]); setFetchError(err.response?.data?.msg || 'Failed to load properties') })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filter])

  /* ── Edit ── */
  const openEdit = (p) => {
    setEditForm({ propertyName: p.propertyName, location: p.location, monthlyRent: p.monthlyRent })
    setEditError(null)
    setEditModal(p)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setEditError(null)
    try {
      const res = await api.put(`/properties/${editModal._id}`, {
        propertyName: editForm.propertyName.trim(),
        location: editForm.location.trim(),
        monthlyRent: Number(editForm.monthlyRent)
      })
      setItems(prev => prev.map(p => p._id === editModal._id ? { ...p, ...res.data } : p))
      setEditModal(null)
    } catch (err) {
      setEditError(err.response?.data?.msg || 'Failed to update property')
    } finally {
      setSaving(false)
    }
  }

  /* ── Delete ── */
  const confirmDelete = (p) => {
    setDeleteError(null)
    setDeleteConfirm({ id: p._id, name: p.propertyName, status: p.status })
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return
    setDeleting(deleteConfirm.id)
    setDeleteError(null)
    try {
      await api.delete(`/properties/${deleteConfirm.id}`)
      setItems(prev => prev.filter(p => p._id !== deleteConfirm.id))
      setDeleteConfirm(null)
    } catch (err) {
      setDeleteError(err.response?.data?.msg || 'Failed to delete property')
    } finally {
      setDeleting(null)
    }
  }

  // Filter local items based on search term
  const filteredItems = items.filter(p => 
    p.propertyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.location.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto space-y-6">

      {/* ── Edit Modal ── */}
      <AnimatePresence>
        {editModal && (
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
                  <span>Modify Property Specs</span>
                </h3>
                <button onClick={() => setEditModal(null)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                  <X size={16} />
                </button>
              </div>

              {editError && (
                <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl px-3.5 py-2.5 flex items-start gap-1.5">
                  <AlertCircle size={16} className="mt-0.5" />
                  <span>{editError}</span>
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                    Property Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.propertyName}
                    onChange={e => setEditForm({ ...editForm, propertyName: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                    Location <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.location}
                    onChange={e => setEditForm({ ...editForm, location: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
                    Monthly Rent (৳) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={editForm.monthlyRent}
                    onChange={e => setEditForm({ ...editForm, monthlyRent: e.target.value })}
                    className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-primary text-white py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition text-sm font-semibold shadow-sm"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditModal(null)}
                    disabled={saving}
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

      {/* ── Delete Modal ── */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full border border-slate-100"
            >
              <div className="p-3 bg-red-50 text-red-600 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <AlertCircle size={24} />
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-1">Delete Property?</h3>
              <p className="text-sm text-slate-500 mb-4 leading-relaxed">
                <span className="font-semibold text-slate-700">"{deleteConfirm.name}"</span> will be permanently deleted from database.
              </p>
              {deleteConfirm.status === 'Rented' && (
                <div className="text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-xl p-3 mb-4 flex items-start gap-1.5 leading-normal">
                  <span>⚠️</span>
                  <span>This property is currently <strong>Rented</strong>. Deleting it will also remove the active tenant record and all payment histories.</span>
                </div>
              )}
              {deleteConfirm.status === 'Available' && (
                <p className="text-xs text-slate-400 mb-4">This action cannot be reverted.</p>
              )}
              {deleteError && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl p-3 mb-4">{deleteError}</p>
              )}
              <div className="flex gap-3">
                <button onClick={handleDelete} disabled={!!deleting}
                  className="flex-1 bg-red-600 text-white py-2.5 rounded-xl hover:bg-red-700 disabled:opacity-50 transition text-sm font-semibold shadow-md shadow-red-100">
                  {deleting ? 'Deleting...' : 'Yes, Delete'}
                </button>
                <button onClick={() => { setDeleteConfirm(null); setDeleteError(null) }} disabled={!!deleting}
                  className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-slate-200 transition text-sm font-semibold">
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Header ── */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Rental Properties</h1>
          <p className="text-sm text-slate-500 mt-1">Manage physical units, monthly rent rates, and tenancy scopes.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition shadow-sm">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <Link to="/properties/create"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700 transition shadow-md shadow-indigo-100">
            <Plus size={14} />
            <span>Add Property</span>
          </Link>
        </div>
      </div>

      {/* Search & Filters Panel */}
      <div className="glass-card border border-white/20 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Filter Tabs */}
        <div className="flex gap-1.5 w-full md:w-auto">
          {['All', 'Available', 'Rented', 'Unpaid'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex-1 md:flex-initial ${
                filter === f 
                  ? 'bg-primary text-white border-primary shadow-sm shadow-indigo-100' 
                  : 'bg-white border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}>
              {f}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
            <Search size={14} />
          </span>
          <input
            type="text"
            placeholder="Search by name or location..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-xl outline-none text-xs premium-input"
          />
        </div>
      </div>

      {/* ── Body ── */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400">Fetching properties list...</p>
          </div>
        </div>
      ) : fetchError ? (
        <div className="text-center py-16 bg-rose-50 border border-rose-100 rounded-2xl max-w-xl mx-auto p-6 shadow-sm">
          <div className="p-3 bg-rose-100 text-rose-600 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
            <AlertCircle size={22} />
          </div>
          <p className="text-rose-700 font-semibold mb-3">{fetchError}</p>
          <button onClick={load} className="text-xs bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl transition font-semibold">Retry Fetch</button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white border border-dashed rounded-2xl max-w-xl mx-auto p-8 shadow-sm">
          <div className="p-4 bg-slate-50 rounded-full w-14 h-14 flex items-center justify-center mx-auto mb-3 text-slate-400">
            <Building2 size={26} />
          </div>
          <p className="text-slate-500 font-bold mb-1">No units found</p>
          <p className="text-slate-400 text-sm mb-5 leading-normal">Your search query or selected tab does not match any current properties.</p>
          <Link to="/properties/create" className="inline-flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-indigo-700 transition shadow-sm">
            <Plus size={13} />
            <span>Create New Property</span>
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map(p => (
            <motion.div 
              key={p._id} 
              whileHover={{ y: -3 }}
              className="glass-card p-5 rounded-2xl border border-white/20 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-3 gap-2">
                  <h3 className="font-bold text-slate-800 text-base leading-tight truncate">{p.propertyName}</h3>
                  <StatusBadge status={p.status} />
                </div>
                
                <div className="space-y-1.5 mb-4">
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <MapPin size={12} className="text-slate-400 shrink-0" />
                    <span className="truncate">{p.location}</span>
                  </p>
                  <p className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <DollarSign size={12} className="text-indigo-500" />
                    <span>৳ {formatNumber(p.monthlyRent)} / month</span>
                  </p>
                </div>
                
                {p.tenant && (
                  <div className="mb-4 bg-slate-50/70 border border-slate-100 rounded-xl p-2.5 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 animate-pulse" />
                    <div className="text-[10px] text-slate-500 leading-none">
                      Active Tenant: <span className="font-bold text-slate-700">{p.tenant.name}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-1.5 pt-3 border-t border-slate-100/60">
                <Link to={`/properties/${p._id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1 text-center text-xs font-semibold py-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-slate-600"
                  title="View Specs"
                >
                  <Eye size={13} />
                  <span>Details</span>
                </Link>
                
                {p.status === 'Available' && (
                  <Link to={`/properties/${p._id}/rent`}
                    className="flex-1 inline-flex items-center justify-center gap-1 text-center text-xs font-semibold py-1.5 bg-cyan-50 border border-cyan-100 text-cyan-700 rounded-xl hover:bg-cyan-100 hover:text-cyan-800 transition-colors"
                  >
                    <UserPlus size={13} />
                    <span>Rent</span>
                  </Link>
                )}
                
                {!isReadOnly && (
                  <>
                    <button
                      onClick={() => openEdit(p)}
                      className="p-2 text-slate-400 hover:text-indigo-600 border border-slate-200/80 rounded-xl hover:bg-slate-50 transition-colors"
                      title="Modify Details"
                    >
                      <Edit3 size={13} />
                    </button>
                    
                    <button
                      onClick={() => confirmDelete(p)}
                      disabled={deleting === p._id}
                      className="p-2 text-slate-400 hover:text-rose-600 border border-slate-200/80 rounded-xl hover:bg-slate-50 transition-colors"
                      title="Delete Property"
                    >
                      <Trash2 size={13} />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
