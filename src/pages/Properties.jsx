import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'
import { formatNumber } from '../utils/files'

export default function Properties() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)
  const [fetchError, setFetchError] = useState(null)

  const load = () => {
    setLoading(true)
    setFetchError(null)
    const params = filter !== 'All' ? { status: filter } : {}
    api.get('/properties', { params })
      .then(r => {
        setItems(Array.isArray(r.data) ? r.data : [])
        setFetchError(null)
      })
      .catch(err => {
        console.error('Failed to fetch properties:', err)
        setItems([])
        setFetchError(err.response?.data?.msg || 'Failed to load properties')
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filter])

  // Refresh data when page is visited (for newly created properties)
  useEffect(() => {
    load()
  }, [])

  const deleteProperty = async (id) => {
    if (!window.confirm('Delete this property?')) return
    setDeleting(id)
    try {
      await api.delete(`/properties/${id}`)
      setItems(items.filter(p => p._id !== id))
    } catch (err) {
      alert('Failed to delete property')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Property List</h1>
        <div className="flex gap-2">
          <button onClick={load} disabled={loading}
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-white border text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition">
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <Link to="/properties/create"
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-primary text-white hover:bg-blue-700 transition">
            Add Property
          </Link>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {['All', 'Available', 'Rented'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${filter === f ? 'bg-primary text-white' : 'bg-white border text-gray-700 hover:bg-gray-50'}`}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading properties...</div>
      ) : fetchError ? (
        <div className="text-center py-12 bg-red-50 rounded-lg border border-red-200">
          <p className="text-red-600 mb-4">{fetchError}</p>
          <button onClick={load} className="text-sm bg-primary text-white px-4 py-2 rounded-lg">Retry</button>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500 mb-4">No properties found</p>
          <Link to="/properties/create" className="text-primary hover:underline">Add your first property</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(Array.isArray(items) ? items : []).map(p => (
            <div key={p._id} className="bg-white p-5 rounded-lg shadow-sm border hover:shadow-md transition">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-lg">{p.propertyName}</h3>
                <StatusBadge status={p.status} />
              </div>
              <p className="text-sm text-gray-600 mb-1">{p.location}</p>
              <p className="text-sm font-medium text-gray-900 mb-4">৳ {formatNumber(p.monthlyRent)} / month</p>
              {p.tenant && (
                <p className="text-xs text-gray-500 mb-3">Tenant: {p.tenant.name}</p>
              )}
              <div className="flex gap-2">
                <Link to={`/properties/${p._id}`}
                  className="flex-1 text-center text-sm px-3 py-2 border rounded-lg hover:bg-gray-50 transition">
                  View Details
                </Link>
                {p.status === 'Available' && (
                  <Link to={`/properties/${p._id}/rent`}
                    className="flex-1 text-center text-sm px-3 py-2 bg-accent text-white rounded-lg hover:bg-cyan-600 transition">
                    Rent
                  </Link>
                )}
                <button onClick={() => deleteProperty(p._id)} disabled={deleting === p._id}
                  className="flex-1 text-center text-sm px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition">
                  {deleting === p._id ? '...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
