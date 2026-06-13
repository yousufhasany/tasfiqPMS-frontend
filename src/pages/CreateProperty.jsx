import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { Building2, MapPin, DollarSign, ArrowLeft, Check, AlertCircle, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function CreateProperty() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ propertyName: '', location: '', monthlyRent: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(null)

  React.useEffect(() => {
    console.log('CreateProperty page loaded')
    window.testProperty = async () => {
      console.log('TEST: Creating property with test data...')
      try {
        const response = await api.post('/properties', {
          propertyName: 'TEST_' + Date.now(),
          location: 'TEST_LOCATION',
          monthlyRent: 5000
        })
        console.log('TEST SUCCESS:', response.data)
        alert('Test property created! ID: ' + response.data._id)
      } catch (err) {
        console.error('TEST FAILED:', err.response?.data || err.message)
        alert('Test failed: ' + (err.response?.data?.msg || err.message))
      }
    }
  }, [])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)
    
    try {
      const response = await api.post('/properties', { 
        propertyName: form.propertyName.trim(),
        location: form.location.trim(),
        monthlyRent: Number(form.monthlyRent)
      })
      
      setSuccess('Property saved successfully!')
      await new Promise(resolve => setTimeout(resolve, 800))
      navigate('/properties')
    } catch (err) {
      const errorMsg = err.response?.data?.msg || err.message || 'Unknown error'
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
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
            <Building2 size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">Add Property Unit</h2>
            <p className="text-xs text-slate-400 mt-0.5">Register a physical unit for rental operations.</p>
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-5 text-xs text-red-600 bg-red-50/80 border border-red-100 p-3 rounded-xl flex items-start gap-1.5"
            >
              <AlertCircle size={14} className="mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}
          {success && (
            <motion.div 
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-5 text-xs text-emerald-600 bg-emerald-50/80 border border-emerald-100 p-3 rounded-xl flex items-start gap-1.5"
            >
              <Check size={14} className="mt-0.5" />
              <span>{success}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
              Property Name / Label
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <Building2 size={15} />
              </span>
              <input 
                name="propertyName" 
                required 
                placeholder="e.g. Unit 4B - Warehouse A"
                value={form.propertyName} 
                onChange={handleChange}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl outline-none text-sm premium-input" 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
              Area / Location
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <MapPin size={15} />
              </span>
              <input 
                name="location" 
                required 
                placeholder="e.g. Sector 3, Uttara, Dhaka"
                value={form.location} 
                onChange={handleChange}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl outline-none text-sm premium-input" 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
              Monthly Rent Price (৳)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <DollarSign size={15} className="text-indigo-500" />
              </span>
              <input 
                name="monthlyRent" 
                type="number" 
                min="0" 
                required 
                placeholder="e.g. 25000"
                value={form.monthlyRent} 
                onChange={handleChange}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl outline-none text-sm premium-input" 
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-100 mt-6">
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 bg-primary text-white py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors text-sm font-semibold shadow-sm"
            >
              {loading ? 'Registering...' : 'Add Property'}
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
      </motion.div>
    </div>
  )
}
