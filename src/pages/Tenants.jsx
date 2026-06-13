import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'
import { Users, Phone, MapPin, Building2, Eye, UserX } from 'lucide-react'
import { motion } from 'framer-motion'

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
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Active Leases &amp; Tenants</h1>
        <p className="text-sm text-slate-500 mt-1">Directory of registered tenants, mobile contacts, and rented units.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400">Loading tenants list...</p>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-white border border-dashed rounded-2xl max-w-xl mx-auto p-8 shadow-sm">
          <div className="p-4 bg-slate-50 rounded-full w-14 h-14 flex items-center justify-center mx-auto mb-3 text-slate-400">
            <UserX size={26} />
          </div>
          <p className="text-slate-500 font-bold mb-1">No Tenants Registered</p>
          <p className="text-slate-400 text-sm mb-5 leading-normal">Tenants are auto-registered once you lease an available property unit.</p>
          <Link to="/rent-property" className="inline-flex items-center gap-1.5 bg-primary text-white px-4.5 py-2.5 rounded-xl text-xs font-semibold hover:bg-indigo-700 transition shadow-sm">
            <span>Lease a Property</span>
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(Array.isArray(items) ? items : []).map(t => (
            <motion.div 
              key={t._id} 
              whileHover={{ y: -3 }}
              className="glass-card p-5 rounded-2xl border border-white/20 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shadow-inner">
                    <Users size={16} />
                  </div>
                  <h3 className="font-bold text-slate-800 text-base leading-tight truncate">{t.name}</h3>
                </div>

                <div className="space-y-1.5 mb-4 text-xs font-medium text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <Phone size={12} className="text-slate-400 shrink-0" />
                    <span>{t.mobile}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-400">
                    <MapPin size={12} className="text-slate-400 shrink-0" />
                    <span className="truncate" title={t.address}>{t.address}</span>
                  </p>
                </div>

                {t.property && (
                  <div className="flex items-center justify-between border-t border-slate-100/60 pt-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 shrink-0">
                      <Building2 size={12} />
                      <span className="truncate max-w-[130px]">{t.property.propertyName}</span>
                    </span>
                    <StatusBadge status={t.property.status} />
                  </div>
                )}
              </div>

              <Link to={`/tenants/${t._id}`}
                className="flex items-center justify-center gap-1.5 w-full mt-4 text-center text-xs font-semibold py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-slate-600">
                <Eye size={13} />
                <span>View Details</span>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
