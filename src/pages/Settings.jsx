import React, { useState } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Settings as SettingsIcon, ShieldAlert, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Settings() {
  const { propertyName, refreshSettings } = useAuth()
  const [value, setValue] = useState(propertyName || '')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(null)
  const [error, setError] = useState(null)

  // Keep local input in sync when context loads
  React.useEffect(() => {
    setValue(propertyName || '')
  }, [propertyName])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!value.trim()) return setError('Property name cannot be empty')
    setSaving(true)
    setError(null)
    setSuccess(null)
    try {
      await api.put('/settings', { propertyName: value.trim() })
      await refreshSettings()
      setSuccess('Property name updated successfully')
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to update settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">System Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Configure global application variables and descriptors.</p>
      </div>

      <div className="glass-card border border-white/20 shadow-sm p-6 rounded-2xl">
        <h2 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
          <SettingsIcon size={18} className="text-indigo-500" />
          <span>General Properties Setup</span>
        </h2>
        <p className="text-sm text-slate-500 mb-5 leading-normal">
          Change the property descriptor title. This affects the header branding and login splash texts.
        </p>

        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-4 p-3.5 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-sm flex items-center gap-2 shadow-sm"
            >
              <ShieldAlert size={16} />
              <span>{error}</span>
            </motion.div>
          )}
          {success && (
            <motion.div 
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-4 p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-sm flex items-center gap-2 shadow-sm"
            >
              <Check size={16} className="text-emerald-500" />
              <span>{success}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
              Property Name Label
            </label>
            <input
              type="text"
              value={value}
              onChange={e => setValue(e.target.value)}
              placeholder="e.g. Warehouse Rental"
              className="w-full rounded-xl outline-none text-sm premium-input py-2.5 px-3.5"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={saving || value.trim() === propertyName}
            className="bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-all font-semibold text-sm shadow-sm shadow-indigo-100/50 mt-1"
          >
            {saving ? 'Updating Settings...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  )
}
