import React, { useState } from 'react'
import api from '../services/api'

export default function CreateTenant(){
  const [form, setForm] = useState({ name: '', phone: '', nid: '' })
  const [files, setFiles] = useState(null)
  const [msg, setMsg] = useState(null)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    try{
      const res = await api.post('/tenants', form)
      const id = res.data._id
      if (files) {
        const fd = new FormData();
        for (let i=0;i<files.length;i++) fd.append('documents', files[i])
        await api.post(`/uploads/tenant/${id}`, fd, { headers: {'Content-Type': 'multipart/form-data'} })
      }
      setMsg('Tenant created')
    }catch(err){ setMsg('Error creating tenant') }
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-lg font-semibold mb-4">Add Tenant</h2>
      {msg && <div className="mb-2">{msg}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
        <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
        <input name="nid" placeholder="NID" value={form.nid} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
        <input type="file" multiple onChange={e=>setFiles(e.target.files)} />
        <div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded">Create</button>
        </div>
      </form>
    </div>
  )
}
