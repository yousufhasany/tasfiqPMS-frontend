import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function CreateProperty() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ propertyName: '', location: '', monthlyRent: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await api.post('/properties', { ...form, monthlyRent: Number(form.monthlyRent) })
      navigate('/properties')
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to create property')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-bold mb-1">Add Property</h2>
        <p className="text-sm text-gray-500 mb-6">Register a new property for rent</p>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Property Name</label>
            <input name="propertyName" required value={form.propertyName} onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Area / Location</label>
            <input name="location" required value={form.location} onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Rent Price (৳)</label>
            <input name="monthlyRent" type="number" min="0" required value={form.monthlyRent} onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading}
              className="flex-1 bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition">
              {loading ? 'Saving...' : 'Save Property'}
            </button>
            <button type="button" onClick={() => navigate('/properties')}
              className="px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
