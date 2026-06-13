import React, { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  LayoutDashboard, 
  Building2, 
  PlusCircle, 
  UserCheck, 
  Coins, 
  Users, 
  Briefcase, 
  History, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Building,
  Landmark
} from 'lucide-react'

export default function Navbar() {
  const token = localStorage.getItem('token')
  const { user, propertyName, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (!token) return null

  const isAdmin = !user || user.role === 'admin'
  const isOffice = user?.role === 'office'

  const links = [
    ...(isAdmin ? [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/properties', label: 'Properties', icon: Building2 },
      { path: '/properties/create', label: 'Add Property', icon: PlusCircle },
      { path: '/rent-property', label: 'Rent Property', icon: UserCheck },
      { path: '/rent-collection', label: 'Rent Collection', icon: Coins },
      { path: '/tenants', label: 'Tenants', icon: Users },
    ] : []),
    ...((isAdmin || isOffice) ? [
      { path: '/office-projects', label: 'Projects', icon: Briefcase }
    ] : []),
    { path: '/office-transactions', label: 'Office Ledger', icon: History },
    { path: '/bank-transactions', label: 'Bank Ledger', icon: Landmark },
    ...(isAdmin ? [
      { path: '/settings', label: 'Settings', icon: Settings }
    ] : [])
  ]

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 text-sm font-medium transition-all px-3 py-2 rounded-lg border border-transparent ${
      isActive
        ? 'text-primary bg-primary-50/80 border-primary-100 shadow-sm shadow-indigo-100/20 font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
    }`

  return (
    <nav className="glass-panel sticky top-0 z-50 w-full border-b backdrop-blur-md bg-white/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-lg text-white shadow-md shadow-indigo-200">
              <Building size={18} />
            </div>
            <Link to={isOffice ? "/office-projects" : "/dashboard"} className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent tracking-tight">
              {propertyName || 'tasfiqPMS'}
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {links.map(link => {
              const Icon = link.icon
              return (
                <NavLink key={link.path} to={link.path} className={navLinkClass}>
                  <Icon size={15} />
                  <span>{link.label}</span>
                </NavLink>
              )
            })}
            <button
              onClick={logout}
              className="flex items-center gap-2 text-sm font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-2 rounded-lg transition-all ml-2"
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile Nav Toggle */}
          <div className="flex lg:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-600 hover:text-slate-900 p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md animate-in slide-in-from-top duration-200">
          <div className="px-2 pt-2 pb-4 space-y-1">
            {links.map(link => {
              const Icon = link.icon
              return (
                <NavLink 
                  key={link.path} 
                  to={link.path} 
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 text-sm font-medium transition-all px-4 py-3 rounded-lg border border-transparent ${
                      isActive
                        ? 'text-primary bg-primary-50 border-primary-100 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon size={16} />
                  <span>{link.label}</span>
                </NavLink>
              )
            })}
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                logout()
              }}
              className="flex w-full items-center gap-3 text-sm font-medium text-rose-600 hover:bg-rose-50 px-4 py-3 rounded-lg transition-colors"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
