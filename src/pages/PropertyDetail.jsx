import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'
import { getFileUrl, sortPaymentsDesc, formatNumber } from '../utils/files'

function formatDateInput(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toISOString().split('T')[0]
}

export default function PropertyDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [editingTenant, setEditingTenant] = useState(false)
  const [editingRent, setEditingRent] = useState(false)
  const [editingRentStart, setEditingRentStart] = useState(false)
  const [tenantForm, setTenantForm] = useState({ name: '', address: '', mobile: '' })
  const [rentPrice, setRentPrice] = useState('')
  const [rentStartDate, setRentStartDate] = useState('')
  const [msg, setMsg] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = () => {
    api.get(`/properties/${id}`).then(r => {
      setData({ ...r.data, payments: sortPaymentsDesc(r.data.payments || []) })
      if (r.data.property.tenant) {
        setTenantForm({
          name: r.data.property.tenant.name,
          address: r.data.property.tenant.address,
          mobile: r.data.property.tenant.mobile
        })
      }
      setRentPrice(r.data.property.monthlyRent)
      setRentStartDate(formatDateInput(r.data.property.rentStartDate))
    }).catch(() => {})
  }

  useEffect(() => { load() }, [id])

  const saveTenant = async () => {
    try {
      await api.put(`/tenants/${data.property.tenant._id}`, tenantForm)
      setEditingTenant(false)
      setMsg('Tenant updated')
      load()
    } catch {
      setMsg('Failed to update tenant')
    }
  }

  const saveRentPrice = async () => {
    try {
      await api.put(`/properties/${id}/rent-price`, { monthlyRent: Number(rentPrice) })
      setEditingRent(false)
      setMsg('Rent price updated')
      load()
    } catch {
      setMsg('Failed to update rent price')
    }
  }

  const saveRentStartDate = async () => {
    try {
      await api.put(`/properties/${id}/rent-start-date`, { rentStartDate })
      setEditingRentStart(false)
      setMsg('Rent start date updated')
      load()
    } catch {
      setMsg('Failed to update rent start date')
    }
  }

  const deleteProperty = async () => {
    if (!window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) return
    setDeleting(true)
    try {
      await api.delete(`/properties/${id}`)
      navigate('/properties')
    } catch (err) {
      setMsg('Failed to delete property')
      setDeleting(false)
    }
  }

  if (!data) return <div className="text-center py-12 text-gray-500">Loading...</div>

  const { property, payments } = data
  const tenant = property.tenant
  const nidUrl = tenant ? getFileUrl(tenant.nidDocument) : null

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-3 mb-6">
        <Link to="/properties" className="text-sm text-gray-500 hover:text-primary">&larr; Back to Properties</Link>
        <button onClick={deleteProperty} disabled={deleting} className="text-sm px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
          {deleting ? 'Deleting...' : 'Delete Property'}
        </button>
      </div>

      {msg && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}

      <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold">{property.propertyName}</h2>
            <p className="text-gray-600">{property.location}</p>
          </div>
          <StatusBadge status={property.status} />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Property Information</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">Status</dt><dd>{property.status}</dd></div>
              <div className="flex justify-between items-center">
                <dt className="text-gray-500">Rent Start</dt>
                <dd className="flex items-center gap-2">
                  {editingRentStart ? (
                    <>
                      <input type="date" value={rentStartDate} onChange={e => setRentStartDate(e.target.value)}
                        className="border px-2 py-1 rounded text-sm" />
                      <button onClick={saveRentStartDate} className="text-xs bg-primary text-white px-2 py-1 rounded">Save</button>
                      <button onClick={() => setEditingRentStart(false)} className="text-xs text-gray-500">Cancel</button>
                    </>
                  ) : (
                    <>
                      <span>{property.rentStartDate ? new Date(property.rentStartDate).toLocaleDateString() : '—'}</span>
                      {property.status === 'Rented' && (
                        <button onClick={() => setEditingRentStart(true)} className="text-xs text-primary hover:underline">Edit</button>
                      )}
                    </>
                  )}
                </dd>
              </div>
              <div className="flex justify-between items-center">
                <dt className="text-gray-500">Monthly Rent</dt>
                <dd className="flex items-center gap-2">
                  {editingRent ? (
                    <>
                      <input type="number" value={rentPrice} onChange={e => setRentPrice(e.target.value)}
                        className="w-24 border px-2 py-1 rounded text-sm" />
                      <button onClick={saveRentPrice} className="text-xs bg-primary text-white px-2 py-1 rounded">Save</button>
                      <button onClick={() => setEditingRent(false)} className="text-xs text-gray-500">Cancel</button>
                    </>
                  ) : (
                    <>
                      <span className="font-medium">৳ {formatNumber(property.monthlyRent)}</span>
                      <button onClick={() => setEditingRent(true)} className="text-xs text-primary hover:underline">Edit</button>
                    </>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Tenant Information</h3>
            {tenant ? (
              editingTenant ? (
                <div className="space-y-2">
                  <input value={tenantForm.name} onChange={e => setTenantForm({ ...tenantForm, name: e.target.value })}
                    className="w-full border px-3 py-2 rounded-lg text-sm" placeholder="Name" />
                  <textarea value={tenantForm.address} onChange={e => setTenantForm({ ...tenantForm, address: e.target.value })}
                    className="w-full border px-3 py-2 rounded-lg text-sm" placeholder="Address" rows={2} />
                  <input value={tenantForm.mobile} onChange={e => setTenantForm({ ...tenantForm, mobile: e.target.value })}
                    className="w-full border px-3 py-2 rounded-lg text-sm" placeholder="Mobile" />
                  <div className="flex gap-2">
                    <button onClick={saveTenant} className="text-sm bg-primary text-white px-3 py-1.5 rounded-lg">Save</button>
                    <button onClick={() => setEditingTenant(false)} className="text-sm text-gray-500">Cancel</button>
                  </div>
                </div>
              ) : (
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-gray-500">Name</dt><dd>{tenant.name}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">Address</dt><dd>{tenant.address}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-500">Mobile</dt><dd>{tenant.mobile}</dd></div>
                  {nidUrl && (
                    <div className="flex justify-between">
                      <dt className="text-gray-500">NID</dt>
                      <dd><a href={nidUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">View PDF</a></dd>
                    </div>
                  )}
                  {(tenant.documents || []).map(doc => (
                    <div key={doc._id} className="flex justify-between">
                      <dt className="text-gray-500">{doc.originalName || 'Document'}</dt>
                      <dd><a href={getFileUrl(doc)} target="_blank" rel="noreferrer" className="text-primary hover:underline">View</a></dd>
                    </div>
                  ))}
                  <button onClick={() => setEditingTenant(true)} className="text-sm text-primary hover:underline mt-2">Edit Tenant</button>
                </dl>
              )
            ) : (
              <div>
                <p className="text-gray-500 text-sm mb-3">No tenant assigned</p>
                <Link to={`/properties/${id}/rent`} className="text-sm bg-accent text-white px-4 py-2 rounded-lg hover:bg-cyan-600 transition">
                  Rent This Property
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="font-semibold text-gray-900 mb-4">Payment History</h3>
        {payments.length === 0 ? (
          <p className="text-gray-500 text-sm">No payments recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-2 pr-4">Date</th>
                  <th className="pb-2 pr-4">Tenant</th>
                  <th className="pb-2 pr-4">Amount</th>
                  <th className="pb-2">Notes</th>
                </tr>
              </thead>
              <tbody>
                {(Array.isArray(payments) ? payments : []).map(p => (
                  <tr key={p._id} className="border-b last:border-0">
                    <td className="py-3 pr-4">{new Date(p.paymentDate).toLocaleDateString()}</td>
                    <td className="py-3 pr-4">{p.tenant?.name}</td>
                    <td className="py-3 pr-4 font-medium">৳ {formatNumber(p.amount)}</td>
                    <td className="py-3 text-gray-500">{p.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
