import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function CreateProperty() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ propertyName: '', location: '', monthlyRent: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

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
    console.log('Available: window.testProperty() to test API')
  }, [])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    const token = localStorage.getItem('token')
    console.log('=== FORM SUBMISSION ===')
    console.log('Token:', token ? 'Present' : 'MISSING!')
    console.log('Form data:', { propertyName: form.propertyName, location: form.location, monthlyRent: Number(form.monthlyRent) })
    console.log('API Base URL:', api.defaults.baseURL)
    
    try {
      console.log('Sending POST request to /properties...')
      const response = await api.post('/properties', { 
        propertyName: form.propertyName.trim(),
        location: form.location.trim(),
        monthlyRent: Number(form.monthlyRent)
      })
      
      console.log('SUCCESS - Status:', response.status, 'Data:', response.data)
      alert('✓ Property saved! ID: ' + response.data._id)
      
      await new Promise(resolve => setTimeout(resolve, 500))
      navigate('/properties')
    } catch (err) {
      const errorMsg = err.response?.data?.msg || err.message || 'Unknown error'
      console.error('ERROR:', { status: err.response?.status, msg: errorMsg })
      setError('Error: ' + errorMsg)
      alert('Failed: ' + errorMsg)
    } finally {
      setLoading(false)
      console.log('=== END SUBMISSION ===')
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
