import React, { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { formatNumber } from '../utils/files'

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
    <div className="max-w-lg mx-auto">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-bold mb-1">Rent Property</h2>
        <p className="text-sm text-gray-500 mb-6">Assign a tenant to an available property</p>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

        {!id && !property && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Property</label>
            {properties.length === 0 ? (
              <p className="text-sm text-gray-500">No available properties. <Link to="/properties/create" className="text-primary">Add one</Link></p>
            ) : (
              <div className="space-y-2">
                {(Array.isArray(properties) ? properties : []).map(p => (
                  <button key={p._id} type="button" onClick={() => selectProperty(p._id)}
                    className="w-full text-left p-3 border rounded-lg hover:border-primary hover:bg-indigo-50 transition">
                    <div className="font-medium">{p.propertyName}</div>
                    <div className="text-sm text-gray-500">{p.location} — ৳ {formatNumber(p.monthlyRent)}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {property && (
          <div className="mb-6 p-4 bg-indigo-50 rounded-lg">
            <div className="font-medium">{property.propertyName}</div>
            <div className="text-sm text-gray-600">{property.location}</div>
            <div className="text-sm font-medium mt-1">Rent: ৳ {formatNumber(property.monthlyRent)}/month</div>
          </div>
        )}

        {(id || property) && (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tenant Name</label>
              <input name="tenantName" required value={form.tenantName} onChange={handleChange}
                className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea name="address" required rows={2} value={form.address} onChange={handleChange}
                className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
              <input name="mobile" required value={form.mobile} onChange={handleChange}
                className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">NID PDF Upload</label>
              <input type="file" accept="application/pdf" onChange={e => setNidFile(e.target.files[0])}
                className="w-full text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rent Start Date</label>
              <input name="rentStartDate" type="date" required value={form.rentStartDate} onChange={handleChange}
                className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading}
                className="flex-1 bg-accent text-white px-4 py-2.5 rounded-lg hover:bg-cyan-600 disabled:opacity-50 transition">
                {loading ? 'Saving...' : 'Confirm Rent'}
              </button>
              <button type="button" onClick={() => navigate('/properties')}
                className="px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
