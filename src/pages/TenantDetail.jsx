import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { formatNumber } from '../utils/files'
import { getFileUrl, sortPaymentsDesc } from '../utils/files'
import { 
  ArrowLeft, 
  Edit3, 
  Check, 
  X, 
  Phone, 
  MapPin, 
  UserCheck, 
  FileText, 
  Upload, 
  Calendar, 
  AlertCircle,
  Building2,
  FileCheck
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function TenantDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const isReadOnly = user?.role?.toLowerCase() === 'manager'
  const [data, setData] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', address: '', mobile: '' })
  const [nidFile, setNidFile] = useState(null)
  const [docFile, setDocFile] = useState(null)
  const [msg, setMsg] = useState(null)

  const load = () => {
    api.get(`/tenants/${id}`).then(r => {
      setData({
        ...r.data,
        payments: sortPaymentsDesc(r.data.payments || []),
        documents: Array.isArray(r.data.documents) ? r.data.documents : []
      })
      setForm({
        name: r.data.tenant.name,
        address: r.data.tenant.address,
        mobile: r.data.tenant.mobile
      })
    }).catch(() => {})
  }

  useEffect(() => { load() }, [id])

  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => setMsg(null), 3000)
      return () => clearTimeout(t)
    }
  }, [msg])

  const save = async () => {
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('address', form.address)
      fd.append('mobile', form.mobile)
      if (nidFile) fd.append('nidPdf', nidFile)

      await api.put(`/tenants/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setEditing(false)
      setNidFile(null)
      setMsg('Tenant details updated successfully')
      load()
    } catch {
      setMsg('Failed to update tenant details')
    }
  }

  const uploadDocument = async () => {
    if (!docFile) return
    try {
      const fd = new FormData()
      fd.append('document', docFile)
      await api.post(`/tenants/${id}/documents`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setDocFile(null)
      setMsg('Document uploaded successfully')
      load()
    } catch {
      setMsg('Failed to upload document')
    }
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Retrieving tenant folder...</p>
        </div>
      </div>
    )
  }

  const { tenant, payments } = data
  const nidUrl = getFileUrl(tenant.nidDocument)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link 
        to="/tenants" 
        className="flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-primary transition-colors"
      >
        <ArrowLeft size={16} />
        <span>Tenants</span>
      </Link>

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

      <div className="glass-card p-6 rounded-2xl border border-white/20 shadow-sm mt-4">
        <div className="flex justify-between items-start mb-4 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <UserCheck size={13} className="text-indigo-500" />
              <span>Tenant Folder</span>
            </div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">{tenant.name}</h2>
          </div>
          {!editing && !isReadOnly && (
            <button 
              onClick={() => setEditing(true)} 
              className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors text-slate-600"
            >
              <Edit3 size={12} />
              <span>Edit Folder</span>
            </button>
          )}
        </div>

        {editing ? (
          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Full Name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2 px-3" />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Address</label>
              <textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2 px-3 resize-none" rows={2} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Mobile Contact</label>
              <input value={form.mobile} onChange={e => setForm({ ...form, mobile: e.target.value })}
                className="w-full rounded-xl outline-none text-sm premium-input py-2 px-3" />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">NID Card PDF Attachment</label>
              <input type="file" accept="application/pdf" onChange={e => setNidFile(e.target.files[0])} className="text-xs" />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button onClick={save} className="text-xs bg-primary text-white px-4.5 py-2.5 rounded-xl hover:bg-indigo-700 transition font-semibold">Save Changes</button>
              <button onClick={() => setEditing(false)} className="text-xs bg-slate-100 text-slate-600 px-4.5 py-2.5 rounded-xl hover:bg-slate-200 transition font-semibold">Cancel</button>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-3.5 text-sm">
              <div className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5"><Phone size={12} /> Mobile Contact</span>
                <span className="font-semibold text-slate-700">{tenant.mobile}</span>
              </div>

              <div className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5"><MapPin size={12} /> Permanent Address</span>
                <span className="font-semibold text-slate-700 truncate max-w-[180px]" title={tenant.address}>{tenant.address}</span>
              </div>
            </div>

            <div className="space-y-3.5 text-sm">
              {nidUrl && (
                <div className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5"><FileCheck size={12} /> NID Identity Card</span>
                  <a href={nidUrl} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 font-bold hover:underline">View PDF File</a>
                </div>
              )}

              {tenant.property && (
                <div className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5"><Building2 size={12} /> Leased Property</span>
                  <Link to={`/properties/${tenant.property._id}`} className="text-xs text-indigo-600 font-bold hover:underline">
                    {tenant.property.propertyName}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="glass-card p-6 rounded-2xl border border-white/20 shadow-sm">
        <h3 className="font-bold text-slate-800 text-sm mb-4 flex items-center gap-2 pb-2 border-b border-slate-100/60">
          <Upload size={16} className="text-indigo-500" />
          <span>Additional Tenant Documentation</span>
        </h3>
        
        <div className="flex flex-wrap items-center gap-3 mb-6 bg-slate-50/50 border border-slate-100 p-4 rounded-xl">
          <input type="file" accept="application/pdf" onChange={e => setDocFile(e.target.files[0])} className="text-xs" />
          <button 
            onClick={uploadDocument} 
            disabled={!docFile}
            className="text-xs bg-primary hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-semibold disabled:opacity-50 transition shadow-sm"
          >
            Upload File
          </button>
        </div>

        {tenant.documents && tenant.documents.length > 0 ? (
          <ul className="grid sm:grid-cols-2 gap-3 text-sm">
            {tenant.documents.map(doc => (
              <li key={doc._id} className="flex justify-between items-center p-3 bg-slate-50/30 border border-slate-100 rounded-xl hover:bg-slate-50/70 transition-colors">
                <span className="text-slate-600 font-medium truncate max-w-[200px]" title={doc.originalName}>{doc.originalName || 'Document'}</span>
                <a href={getFileUrl(doc)} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 font-bold hover:underline flex items-center gap-1">
                  <FileText size={12} />
                  <span>View PDF</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-slate-400 text-xs text-center py-4 border border-dashed border-slate-100 rounded-xl">No additional documentation files uploaded yet.</p>
        )}
      </div>

      <div className="glass-card p-6 rounded-2xl border border-white/20 shadow-sm">
        <h3 className="font-bold text-slate-800 text-sm mb-4 flex items-center gap-2 pb-2 border-b border-slate-100/60">
          <Calendar size={16} className="text-indigo-500" />
          <span>Rent Payments Logs</span>
        </h3>

        {payments.length === 0 ? (
          <p className="text-slate-400 text-xs text-center py-4">No rental payments recorded for this tenant.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {payments.map(p => (
              <div key={p._id} className="flex justify-between items-center p-3.5 bg-slate-50/50 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors text-sm">
                <div>
                  <div className="font-bold text-slate-700 text-xs flex items-center gap-1 mb-1">
                    <Building2 size={12} className="text-slate-400" />
                    <span>{p.property?.propertyName || '—'}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium">
                    {new Date(p.paymentDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div className="font-extrabold text-emerald-600">৳ {formatNumber(p.amount)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
