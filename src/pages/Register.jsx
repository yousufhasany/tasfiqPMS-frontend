import React, { useState } from 'react'
import api, { setAuthToken } from '../services/api'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { User, Mail, Lock, ShieldCheck, ArrowRight, Building } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('manager')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const normalizedRole = (role || '').toLowerCase();
    if (normalizedRole === 'admin' || normalizedRole === 'admin2') {
      setError('Registration of Admin/Admin2 roles is not allowed.');
      setLoading(false);
      return;
    }

    // clear any stale token/header before registering
    try { localStorage.removeItem('token'); setAuthToken(null) } catch (e) {}
    try {
      const res = await api.post('/auth/register', { name, email, password, role })
      const { token, role: assignedRole } = res.data
      await login(token)

      // Redirect based on assigned role
      const assignedRoleLower = (assignedRole || '').toLowerCase();
      if (assignedRoleLower === 'admin' || assignedRoleLower === 'admin2' || assignedRoleLower === 'manager') {
        navigate('/modules')
      } else if (assignedRoleLower === 'finance_manager') {
        navigate('/finance-dashboard')
      } else {
        navigate('/office-projects')
      }
    } catch (err) {
      setError(err.response?.data?.msg || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-8 relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md glass-card rounded-2xl p-8 border border-white/20 shadow-2xl relative overflow-hidden"
      >
        {/* Subtle horizontal gradient accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500" />
        
        <div className="flex flex-col items-center mb-6">
          <div className="p-3 bg-indigo-50/80 rounded-xl text-primary mb-3 shadow-inner">
            <Building size={26} />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">Create Account</h2>
          <p className="text-sm text-slate-500 mt-1">Register a new profile on the platform</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-600 mb-5 text-sm bg-red-50/80 border border-red-100 p-3 rounded-xl flex items-start gap-2"
          >
            <span>⚠️</span>
            <span>{error}</span>
          </motion.div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                <User size={16} />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Full name"
                className="w-full pl-10 pr-4 py-2 rounded-xl outline-none text-sm premium-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Username or Email</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                <Mail size={16} />
              </span>
              <input
                type="text"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Username or email address"
                className="w-full pl-10 pr-4 py-2 rounded-xl outline-none text-sm premium-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                <Lock size={16} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full pl-10 pr-4 py-2 rounded-xl outline-none text-sm premium-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">Access Role</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                <ShieldCheck size={16} />
              </span>
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl outline-none text-sm premium-input bg-white appearance-none cursor-pointer"
              >
                <option value="manager">Project Manager — view/update assigned projects</option>
                <option value="office">Office Ledger — manage office ledgers</option>
                <option value="finance_manager">Finance Manager — manage office financial records</option>
              </select>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed bg-slate-50 border border-slate-100 rounded-lg p-2.5">
              {role === 'office'
                ? '💼 Access is restricted to office transaction ledger logs.'
                : role === 'finance_manager'
                ? '📈 Access is restricted to office daily finance ledgers and dashboard.'
                : '🛠️ Access is restricted to submitting requests and updating logs for assigned projects.'}
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-2.5 rounded-xl hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition-all font-medium text-sm shadow-md shadow-indigo-100 flex items-center justify-center gap-2 group mt-2"
          >
            <span>{loading ? 'Creating account...' : 'Register'}</span>
            {!loading && <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
