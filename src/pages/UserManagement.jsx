import React, { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  Users, 
  Key, 
  Trash2, 
  ShieldAlert, 
  UserCheck, 
  UserX, 
  Search, 
  Lock,
  X,
  Check,
  RefreshCw,
  Edit2,
  Plus
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function UserManagement() {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Search filter
  const [search, setSearch] = useState('')

  // Modal States
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [newPassword, setNewPassword] = useState('')

  // Create User States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [createForm, setCreateForm] = useState({ name: '', email: '', username: '', password: '', role: 'Manager' })

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const res = await api.get('/users')
      setUsers(res.data)
      setError(null)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to fetch users register')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleToggleStatus = async (userItem) => {
    if (userItem.email === 'tasfiqalam121@gmail.com') return
    const newStatus = userItem.status === 'active' ? 'disabled' : 'active'
    try {
      await api.put(`/users/${userItem._id}/status`, { status: newStatus })
      setSuccess(`User "${userItem.name || userItem.email}" account ${newStatus === 'active' ? 'enabled' : 'disabled'}`)
      fetchUsers()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to update user account status')
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)
    try {
      const payload = { ...createForm }
      if (!payload.username) {
        payload.username = payload.email
      }
      await api.post('/auth/register', payload)
      setSuccess(`User account for "${payload.name || payload.email}" created successfully.`)
      setCreateForm({ name: '', email: '', username: '', password: '', role: 'Manager' })
      setIsCreateModalOpen(false)
      fetchUsers()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to create new user account')
    } finally {
      setLoading(false)
    }
  }

  const handleRoleChange = async (userItem, newRole) => {
    if (userItem.email === 'tasfiqalam121@gmail.com') return
    if (userItem._id === user?.id || userItem._id === user?._id) {
      setError('You are not allowed to change your own role.')
      return
    }
    try {
      await api.put(`/users/${userItem._id}/role`, { role: newRole })
      setSuccess(`Updated role of "${userItem.name || userItem.email}" to ${newRole}`)
      fetchUsers()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to update user role')
    }
  }

  const handleDeleteUser = async (userItem) => {
    if (userItem.email === 'tasfiqalam121@gmail.com') return
    if (!window.confirm(`Are you sure you want to permanently delete the account of "${userItem.name || userItem.email}"?`)) return
    try {
      await api.delete(`/users/${userItem._id}`)
      setSuccess('User account deleted successfully')
      fetchUsers()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete user account')
    }
  }

  const handleOpenPasswordModal = (userItem) => {
    setSelectedUser(userItem)
    setNewPassword('')
    setIsPasswordModalOpen(true)
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (newPassword.trim().length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    try {
      await api.put(`/users/${selectedUser._id}/password`, { password: newPassword })
      setSuccess(`Password updated successfully for "${selectedUser.name || selectedUser.email}"`)
      setIsPasswordModalOpen(false)
      setSelectedUser(null)
      setNewPassword('')
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to change user password')
    }
  }

  const filteredUsers = users.filter(usr => 
    (usr.name && usr.name.toLowerCase().includes(search.toLowerCase())) ||
    usr.email.toLowerCase().includes(search.toLowerCase()) ||
    usr.role.toLowerCase().includes(search.toLowerCase())
  )

  const roles = [
    { value: 'Admin', label: 'Admin' },
    { value: 'Admin2', label: 'Admin 2' },
    { value: 'Manager', label: 'Manager' },
    { value: 'admin', label: 'Admin (Legacy)' },
    { value: 'office', label: 'Office Ledger' },
    { value: 'manager', label: 'Project Manager (Legacy)' },
    { value: 'finance_manager', label: 'Finance Manager' }
  ]

  return (
    <div className="space-y-6 py-6">
      {/* Alert display */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-red-50 border border-red-100 p-4 rounded-2xl text-red-600 text-sm flex justify-between items-center shadow-sm"
          >
            <span className="flex items-center gap-2">⚠️ {error}</span>
            <button onClick={() => setError(null)}><X size={16} /></button>
          </motion.div>
        )}
        {success && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl text-emerald-700 text-sm flex justify-between items-center shadow-sm"
          >
            <span className="flex items-center gap-2"><Check size={16} /> {success}</span>
            <button onClick={() => setSuccess(null)}><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 font-sans">User Management Dashboard</h1>
          <p className="text-slate-500 mt-1">Admin dashboard to manage platform login permissions, change passwords, and override roles.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md active:scale-95 hover:from-indigo-700 hover:to-violet-700"
          >
            <Plus size={14} />
            <span>Create New User</span>
          </button>
          <button 
            onClick={fetchUsers}
            className="flex items-center gap-2 bg-white text-slate-700 border border-slate-200 hover:border-slate-300 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      <div className="glass-card border border-white/20 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <Users className="text-primary" size={20} />
            User Access Registry
          </h3>

          <div className="relative flex-1 md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search by name, email, or role..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-primary transition-all"
            />
          </div>
        </div>

        {/* Directory Register Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-center text-slate-400 py-8 text-sm">Querying database registry...</p>
          ) : filteredUsers.length === 0 ? (
            <p className="text-center text-slate-400 py-8 text-sm">No user accounts found matching query.</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3 pl-3">User Profile</th>
                  <th className="pb-3">Role Designation</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-center">Manage Password</th>
                  <th className="pb-3 text-center">Delete Account</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {filteredUsers.map(usr => {
                  const isMainAdmin = usr.email === 'tasfiqalam121@gmail.com'
                  return (
                    <tr key={usr._id} className="hover:bg-slate-50/45 transition-colors">
                      <td className="py-3.5 pl-3">
                        <div>
                          <span className="font-bold text-slate-800 block text-base">{usr.name || 'Anonymous User'}</span>
                          <span className="text-xs text-slate-400 block mt-0.5">{usr.email}</span>
                        </div>
                      </td>
                      <td className="py-3.5">
                        {isMainAdmin ? (
                          <span className="inline-block px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold rounded-xl text-xs">
                            Owner / Administrator
                          </span>
                        ) : (
                          <select
                            value={usr.role}
                            onChange={(e) => handleRoleChange(usr, e.target.value)}
                            className="text-xs font-semibold px-2 py-1 border border-slate-200 bg-white rounded-lg outline-none focus:border-primary cursor-pointer text-slate-700"
                          >
                            {roles.map(r => (
                              <option key={r.value} value={r.value}>{r.label}</option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="py-3.5">
                        {isMainAdmin ? (
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 border border-emerald-100 text-emerald-700">
                            Active
                          </span>
                        ) : (
                          <button
                            onClick={() => handleToggleStatus(usr)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border transition-all ${usr.status === 'active' ? 'bg-emerald-50 border-emerald-100 text-emerald-700 hover:bg-emerald-100/50' : 'bg-red-50 border-red-100 text-red-600 hover:bg-red-100/50'}`}
                            title="Click to toggle status"
                          >
                            {usr.status === 'active' ? (
                              <>
                                <UserCheck size={12} />
                                Active
                              </>
                            ) : (
                              <>
                                <UserX size={12} />
                                Disabled
                              </>
                            )}
                          </button>
                        )}
                      </td>
                      <td className="py-3.5 text-center">
                        <button
                          onClick={() => handleOpenPasswordModal(usr)}
                          className="px-3 py-1.5 bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                        >
                          <Key size={13} className="text-primary" />
                          Change Password
                        </button>
                      </td>
                      <td className="py-3.5 text-center">
                        {isMainAdmin ? (
                          <span className="text-xs text-slate-300 inline-flex items-center gap-1" title="Protected System Account">
                            <Lock size={12} />
                            Protected
                          </span>
                        ) : (
                          <button
                            onClick={() => handleDeleteUser(usr)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                            title="Delete user account"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CHANGE PASSWORD MODAL */}
      {isPasswordModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600" />
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-slate-800">
                Change User Password
              </h2>
              <button 
                onClick={() => { setIsPasswordModalOpen(false); setSelectedUser(null); }} 
                className="p-1.5 hover:bg-slate-50 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>
            
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-xl p-3 mb-4 leading-relaxed">
              Changing password for <span className="font-bold text-slate-700">{selectedUser.name || selectedUser.email}</span>. New passwords are securely hashed using <span className="font-semibold text-slate-700">bcrypt</span>.
            </p>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">New Secure Password</label>
                <input
                  type="password"
                  required
                  placeholder="Min. 6 characters"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => { setIsPasswordModalOpen(false); setSelectedUser(null); }}
                  className="flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm shadow-indigo-100"
                >
                  Update Password
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* CREATE NEW USER MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 to-violet-600" />
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-slate-800">
                Create New User Account
              </h2>
              <button 
                onClick={() => { setIsCreateModalOpen(false); }} 
                className="p-1.5 hover:bg-slate-50 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={createForm.name}
                  onChange={e => setCreateForm({ ...createForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. user@example.com"
                  value={createForm.email}
                  onChange={e => setCreateForm({ ...createForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Username</label>
                <input
                  type="text"
                  placeholder="Optional (defaults to email)"
                  value={createForm.username}
                  onChange={e => setCreateForm({ ...createForm, username: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="Min. 6 characters"
                  value={createForm.password}
                  onChange={e => setCreateForm({ ...createForm, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Role Designation</label>
                <select
                  value={createForm.role}
                  onChange={e => setCreateForm({ ...createForm, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-white"
                >
                  <option value="Manager">Manager</option>
                  <option value="office">Office Ledger</option>
                  <option value="manager">Project Manager (Legacy)</option>
                  <option value="finance_manager">Finance Manager</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm shadow-indigo-100 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
