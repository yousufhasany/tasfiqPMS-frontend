import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'
import { formatNumber } from '../utils/files'
import { getFileUrl, sortPaymentsDesc } from '../utils/files'

export default function TenantDetail() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', address: '', mobile: '' })
  const [nidFile, setNidFile] = useState(null)
  const [docFile, setDocFile] = useState(null)
  const [msg, setMsg] = useState(null)

  const load = () => {
    api.get(`/tenants/${id}`).then(r => {
      setData({
        ...r.data,
        payments: sortPaymentsDesc(r.data.payments || []),
        documents: Array.isArray(r.data.documents) ? r.data.documents : []
      })
      setForm({
        name: r.data.tenant.name,
        address: r.data.tenant.address,
        mobile: r.data.tenant.mobile
      })
    }).catch(() => {})
  }

  useEffect(() => { load() }, [id])

  const save = async () => {
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('address', form.address)
      fd.append('mobile', form.mobile)
      if (nidFile) fd.append('nidPdf', nidFile)

      await api.put(`/tenants/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setEditing(false)
      setNidFile(null)
      setMsg('Tenant updated')
      load()
    } catch {
      setMsg('Failed to update tenant')
    }
  }

  const uploadDocument = async () => {
    if (!docFile) return
    try {
      const fd = new FormData()
      fd.append('document', docFile)
      await api.post(`/tenants/${id}/documents`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setDocFile(null)
      setMsg('Document uploaded')
      load()
    } catch {
      setMsg('Failed to upload document')
    }
  }

  if (!data) return <div className="text-center py-12 text-gray-500">Loading...</div>

  const { tenant, payments, documents } = data
  const nidUrl = getFileUrl(tenant.nidDocument)

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/tenants" className="text-sm text-gray-500 hover:text-primary">&larr; Back to Tenants</Link>

      {msg && <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">{msg}</div>}

      <div className="bg-white p-6 rounded-lg shadow-sm border mt-4 mb-6">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-2xl font-bold">{tenant.name}</h2>
          {!editing && (
            <button onClick={() => setEditing(true)} className="text-sm text-primary hover:underline">Edit</button>
          )}
        </div>

        {editing ? (
          <div className="space-y-3 max-w-md">
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full border px-3 py-2 rounded-lg" />
            <textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
              className="w-full border px-3 py-2 rounded-lg" rows={2} />
            <input value={form.mobile} onChange={e => setForm({ ...form, mobile: e.target.value })}
              className="w-full border px-3 py-2 rounded-lg" />
            <div>
              <label className="block text-sm text-gray-600 mb-1">Replace NID PDF</label>
              <input type="file" accept="application/pdf" onChange={e => setNidFile(e.target.files[0])} className="text-sm" />
            </div>
            <div className="flex gap-2">
              <button onClick={save} className="bg-primary text-white px-4 py-2 rounded-lg">Save</button>
              <button onClick={() => setEditing(false)} className="text-gray-500 px-4 py-2">Cancel</button>
            </div>
          </div>
        ) : (
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-gray-500">Mobile</dt><dd>{tenant.mobile}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Address</dt><dd>{tenant.address}</dd></div>
            {nidUrl && (
              <div className="flex justify-between">
                <dt className="text-gray-500">NID Document</dt>
                <dd><a href={nidUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">View PDF</a></dd>
              </div>
            )}
            {tenant.property && (
              <div className="flex justify-between">
                <dt className="text-gray-500">Property</dt>
                <dd><Link to={`/properties/${tenant.property._id}`} className="text-primary hover:underline">{tenant.property.propertyName}</Link></dd>
              </div>
            )}
          </dl>
        )}
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
        <h3 className="font-semibold mb-4">Documents</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          <input type="file" accept="application/pdf" onChange={e => setDocFile(e.target.files[0])} className="text-sm" />
          <button onClick={uploadDocument} disabled={!docFile}
            className="text-sm bg-primary text-white px-3 py-1.5 rounded-lg disabled:opacity-50">
            Upload PDF
          </button>
        </div>
        {(tenant.documents?.length > 0 || documents?.length > 0) ? (
          <ul className="space-y-2 text-sm">
            {(tenant.documents || []).map(doc => (
              <li key={doc._id} className="flex justify-between p-2 border rounded">
                <span>{doc.originalName || 'Document'}</span>
                <a href={getFileUrl(doc)} target="_blank" rel="noreferrer" className="text-primary hover:underline">View</a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 text-sm">No additional documents uploaded.</p>
        )}
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="font-semibold mb-4">Payment History</h3>
        {payments.length === 0 ? (
          <p className="text-gray-500 text-sm">No payments recorded.</p>
        ) : (
          <div className="space-y-2">
            {(Array.isArray(payments) ? payments : []).map(p => (
              <div key={p._id} className="flex justify-between p-3 border rounded-lg text-sm">
                <div>
                  <div className="font-medium">{p.property?.propertyName}</div>
                  <div className="text-xs text-gray-500">{new Date(p.paymentDate).toLocaleDateString()}</div>
                </div>
                <div className="font-semibold">৳ {formatNumber(p.amount)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
