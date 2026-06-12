import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { sortPaymentsDesc } from '../utils/files'

export default function RentCollection() {
  const [rentedProperties, setRentedProperties] = useState([])
  const [payments, setPayments] = useState([])
  const [form, setForm] = useState({ property: '', tenant: '', amount: '', paymentDate: '', notes: '' })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [loading, setLoading] = useState(false)

  const loadPayments = () => {
    api.get('/payments').then(r => setPayments(sortPaymentsDesc(r.data || []))).catch(() => setPayments([]))
  }

  const load = () => {
    api.get('/payments/rented-properties').then(r => setRentedProperties(Array.isArray(r.data) ? r.data : [])).catch(() => setRentedProperties([]))
    loadPayments()
  }

  useEffect(() => { load() }, [])

  const handlePropertyChange = e => {
    const propId = e.target.value
    const prop = rentedProperties.find(p => p._id === propId)
    setForm({
      ...form,
      property: propId,
      tenant: prop?.tenant?._id || '',
      amount: prop?.monthlyRent || ''
    })
  }

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const { data: newPayment } = await api.post('/payments', {
        property: form.property,
        tenant: form.tenant,
        amount: Number(form.amount),
        paymentDate: form.paymentDate,
        notes: form.notes
      })
      setSuccess('Payment recorded successfully')
      setForm({ property: '', tenant: '', amount: '', paymentDate: '', notes: '' })
      setPayments(prev => sortPaymentsDesc([newPayment, ...prev]))
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to record payment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Rent Collection</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-semibold mb-4">Collect Monthly Rent</h2>
          {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
          {success && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">{success}</div>}

          {Array.isArray(rentedProperties) && rentedProperties.length === 0 ? (
            <p className="text-gray-500 text-sm">No rented properties. Rent a property first.</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Property</label>
                <select required value={form.property} onChange={handlePropertyChange}
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary outline-none">
                  <option value="">Select property</option>
                  {(Array.isArray(rentedProperties) ? rentedProperties : []).map(p => (
                    <option key={p._id} value={p._id}>{p.propertyName} — {p.tenant?.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tenant</label>
                <input readOnly value={rentedProperties.find(p => p._id === form.property)?.tenant?.name || ''}
                  className="w-full border border-gray-200 bg-gray-50 px-3 py-2 rounded-lg text-gray-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (৳)</label>
                <input type="number" min="0" required value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
                <input type="date" required value={form.paymentDate}
                  onChange={e => setForm({ ...form, paymentDate: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea rows={2} value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition">
                {loading ? 'Saving...' : 'Save Payment'}
              </button>
            </form>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-semibold mb-4">Payment History</h2>
          <p className="text-xs text-gray-400 mb-3">Newest payments first</p>
          {payments.length === 0 ? (
            <p className="text-gray-500 text-sm">No payments recorded yet.</p>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {(Array.isArray(payments) ? payments : []).map(p => (
                <div key={p._id} className="p-3 border rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-sm">{p.property?.propertyName}</div>
                      <div className="text-xs text-gray-500">{p.tenant?.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-sm">৳ {Number(p.amount).toLocaleString()}</div>
                      <div className="text-xs text-gray-500">{new Date(p.paymentDate).toLocaleDateString()}</div>
                    </div>
                  </div>
                  {p.notes && <p className="text-xs text-gray-500 mt-1">{p.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
