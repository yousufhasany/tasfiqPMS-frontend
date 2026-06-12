import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'

export default function Tenants() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/tenants')
      .then(r => setItems(Array.isArray(r.data) ? r.data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tenants</h1>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading tenants...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500">No tenants yet. Rent a property to add tenants.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(Array.isArray(items) ? items : []).map(t => (
            <div key={t._id} className="bg-white p-5 rounded-lg shadow-sm border">
              <h3 className="font-semibold text-lg mb-1">{t.name}</h3>
              <p className="text-sm text-gray-600 mb-1">{t.mobile}</p>
              <p className="text-sm text-gray-500 mb-3 truncate">{t.address}</p>
              {t.property && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{t.property.propertyName}</span>
                  <StatusBadge status={t.property.status} />
                </div>
              )}
              <Link to={`/tenants/${t._id}`}
                className="block mt-4 text-center text-sm px-3 py-2 border rounded-lg hover:bg-gray-50 transition">
                View Details
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
