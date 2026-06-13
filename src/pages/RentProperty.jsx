import React, { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { formatNumber } from '../utils/files'
import { 
  UserPlus, 
  Building2, 
  MapPin, 
  Phone, 
  Calendar, 
  DollarSign, 
  ArrowLeft, 
  AlertCircle, 
  FileText, 
  Plus,
  Home
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function RentProperty() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [property, setProperty] = useState(null)
  const [properties, setProperties] = useState([])
  const [form, setForm] = useState({ tenantName: '', address: '', mobile: '', rentStartDate: '' })
  const [nidFile, setNidFile] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (id) {
      api.get(`/properties/${id}`).then(r => {
        if (r.data.property.status === 'Rented') {
          navigate(`/properties/${id}`)
          return
        }
        setProperty(r.data.property)
      }).catch(() => {})
    } else {
      api.get('/properties', { params: { status: 'Available' } })
        .then(r => setProperties(r.data))
        .catch(() => {})
    }
  }, [id, navigate])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    const propertyId = id || property?._id
    if (!propertyId) {
      setError('Please select a property')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('tenantName', form.tenantName)
      fd.append('address', form.address)
      fd.append('mobile', form.mobile)
      fd.append('rentStartDate', form.rentStartDate)
      if (nidFile) fd.append('nidPdf', nidFile)

      await api.post(`/properties/${propertyId}/rent`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      navigate(`/properties/${propertyId}`)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to rent property')
    } finally {
      setLoading(false)
    }
  }

  const selectProperty = async (propId) => {
    const r = await api.get(`/properties/${propId}`)
    setProperty(r.data.property)
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <Link 
        to="/properties" 
        className="flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-primary transition-colors w-max"
      >
        <ArrowLeft size={16} />
        <span>Properties</span>
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 sm:p-8 rounded-2xl border border-white/20 shadow-xl"
      >
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 mb-6">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <UserPlus size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Lease Out Unit</h2>
            <p className="text-xs text-slate-400 mt-0.5">Assign tenant details and rent schedule configurations.</p>
          </div>
        </div>

        {error && (
          <div className="mb-5 text-xs text-red-700 bg-red-50 border border-red-100 rounded-xl p-3 flex items-start gap-1.5 shadow-sm">
            <AlertCircle size={15} className="mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!id && !property && (
          <div className="mb-6 space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Select Available Property</label>
            {properties.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                <p className="text-slate-400 text-xs mb-3">No available property units found.</p>
                <Link to="/properties/create" className="inline-flex items-center gap-1 bg-primary text-white text-xs font-semibold px-3 py-2 rounded-xl transition shadow-sm">
                  <Plus size={12} />
                  <span>Add Property</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {properties.map(p => (
                  <button 
                    key={p._id} 
                    type="button" 
                    onClick={() => selectProperty(p._id)}
                    className="w-full text-left p-3.5 bg-white border border-slate-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50/30 transition-all shadow-sm hover:shadow"
                  >
                    <div className="font-bold text-slate-800 text-sm">{p.propertyName}</div>
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                      <span className="flex items-center gap-1"><MapPin size={11} /> {p.location}</span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700">৳ {formatNumber(p.monthlyRent)} /mo</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {property && (
          <div className="mb-6 p-4 bg-indigo-50/50 border border-indigo-100/50 rounded-xl flex items-start justify-between gap-4">
            <div>
              <div className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Building2 size={12} />
                <span>Selected Unit</span>
              </div>
              <div className="font-bold text-indigo-950 text-sm">{property.propertyName}</div>
              <div className="text-xs text-indigo-700 mt-0.5">{property.location}</div>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Monthly Value</span>
              <div className="text-sm font-extrabold text-indigo-950 mt-0.5">৳ {formatNumber(property.monthlyRent)}</div>
            </div>
          </div>
        )}

        {(id || property) && (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Tenant Name</label>
              <input 
                name="tenantName" 
                required 
                placeholder="Full name of occupant"
                value={form.tenantName} 
                onChange={handleChange}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5" 
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Permanent Address</label>
              <textarea 
                name="address" 
                required 
                rows={2} 
                placeholder="Permanent or fallback contact address..."
                value={form.address} 
                onChange={handleChange}
                className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5 resize-none" 
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Mobile Number</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <Phone size={15} />
                </span>
                <input 
                  name="mobile" 
                  required 
                  placeholder="e.g. 01712345678"
                  value={form.mobile} 
                  onChange={handleChange}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl outline-none text-sm premium-input" 
                />
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">NID Card Attachment (PDF)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <FileText size={15} />
                </span>
                <input 
                  type="file" 
                  accept="application/pdf" 
                  onChange={e => setNidFile(e.target.files[0])}
                  className="w-full pl-9 pr-4 py-2 rounded-xl outline-none text-xs premium-input bg-white cursor-pointer" 
                />
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Lease Start Date</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <Calendar size={15} />
                </span>
                <input 
                  name="rentStartDate" 
                  type="date" 
                  required 
                  value={form.rentStartDate} 
                  onChange={handleChange}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl outline-none text-sm premium-input bg-white cursor-pointer" 
                />
              </div>
            </div>
            
            <div className="flex gap-3 pt-4 border-t border-slate-100 mt-6">
              <button 
                type="submit" 
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-2.5 rounded-xl hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition-all text-sm font-semibold shadow-sm"
              >
                {loading ? 'Processing...' : 'Confirm Rent'}
              </button>
              <button 
                type="button" 
                onClick={() => navigate('/properties')}
                className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-slate-200 transition-colors text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  )
}
