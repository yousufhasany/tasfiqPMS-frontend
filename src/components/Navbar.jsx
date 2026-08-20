import React, { useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  LayoutDashboard, 
  Building2, 
  PlusCircle, 
  UserCheck, 
  Coins, 
  Users, 
  Briefcase, 
  LogOut, 
  Menu, 
  X,
  Building,
  ArrowLeft,
  Receipt,
  FileText,
  Wallet,
  Landmark
} from 'lucide-react'

export default function Navbar() {
  const location = useLocation()
  const token = localStorage.getItem('token')
  const { user, propertyName, logout, activeModule } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const rawRole = user?.role || 'admin'
  const role = rawRole.toLowerCase()

  if (!token) return null

  if (location.pathname === '/modules') {
    return (
      <nav className="glass-panel sticky top-0 z-50 w-full border-b backdrop-blur-md bg-white/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-lg text-white shadow-md shadow-indigo-200">
                <Building size={18} />
              </div>
              <Link to="/modules" className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent tracking-tight">
                {propertyName || 'tasfiqPMS'}
              </Link>
            </div>
            
            <div className="flex items-center gap-4">
              {role !== 'manager' && (
                <NavLink to="/users" className="text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/50 px-3 py-2 rounded-lg transition-all">
                  User Management
                </NavLink>
              )}
              <button
                onClick={logout}
                className="flex items-center gap-2 text-sm font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-2 rounded-lg transition-all"
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>
    )
  }

  if (location.pathname === '/users') {
    return (
      <nav className="glass-panel sticky top-0 z-50 w-full border-b backdrop-blur-md bg-white/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-lg text-white shadow-md shadow-indigo-200">
                <Building size={18} />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent tracking-tight">
                User Management
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/modules" className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/50 px-3 py-2.5 rounded-xl transition-all">
                <ArrowLeft size={15} />
                <span>Back to Modules</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    )
  }

  let links = []

  if (rawRole === 'Manager') {
    if (activeModule === 'finance') {
      links = [
        { path: '/finance-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/finance-cashbook', label: 'Cash Book', icon: Receipt },
        { path: '/finance-salary', label: 'Salary', icon: Users },
        { path: '/finance-bank-cash', label: 'Bank & Cash', icon: Landmark },
        { path: '/bank-management', label: 'Banks', icon: Landmark },
        { path: '/fund-sources', label: 'Funds', icon: Wallet },
        { path: '/finance-reports', label: 'Reports', icon: FileText },
        { path: '/modules', label: 'Back', icon: ArrowLeft }
      ]
    } else if (activeModule === 'office') {
      links = [
        { path: '/office-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/office-projects', label: 'Projects', icon: Briefcase },
        { path: '/transaction-requests', label: 'Requests', icon: Coins },
        { path: '/project-expenses', label: 'Expenses', icon: Receipt },
        { path: '/office-reports', label: 'Reports', icon: FileText },
        { path: '/modules', label: 'Back', icon: ArrowLeft }
      ]
    } else {
      links = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/properties', label: 'Properties', icon: Building2 },
        { path: '/properties/create', label: 'Add Property', icon: PlusCircle },
        { path: '/rent-property', label: 'Rent Property', icon: UserCheck },
        { path: '/rent-collection', label: 'Rent Collection', icon: Coins },
        { path: '/tenants', label: 'Tenants', icon: Users },
        { path: '/modules', label: 'Back', icon: ArrowLeft }
      ]
    }
  } else if (rawRole === 'manager') {
    links = [
      { path: '/office-projects', label: 'Projects', icon: Briefcase },
      { path: '/project-expenses', label: 'Expenses', icon: Receipt }
    ]
  } else if (role === 'finance_manager') {
    // Finance Manager links
    links = [
      { path: '/finance-dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/finance-cashbook', label: 'Cash Book', icon: Receipt },
      { path: '/finance-salary', label: 'Salary', icon: Users },
      { path: '/finance-bank-cash', label: 'Bank & Cash', icon: Landmark },
      { path: '/bank-management', label: 'Banks', icon: Landmark },
      { path: '/fund-sources', label: 'Funds', icon: Wallet },
      { path: '/finance-reports', label: 'Reports', icon: FileText }
    ]
  } else if (role === 'admin2') {
    // Admin2 links (restricted from property management)
    if (activeModule === 'finance') {
      links = [
        { path: '/finance-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/finance-cashbook', label: 'Cash Book', icon: Receipt },
        { path: '/finance-salary', label: 'Salary', icon: Users },
        { path: '/finance-bank-cash', label: 'Bank & Cash', icon: Landmark },
        { path: '/bank-management', label: 'Banks', icon: Landmark },
        { path: '/fund-sources', label: 'Funds', icon: Wallet },
        { path: '/finance-reports', label: 'Reports', icon: FileText },
        { path: '/modules', label: 'Back', icon: ArrowLeft }
      ]
    } else {
      links = [
        { path: '/office-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/office-projects', label: 'Projects', icon: Briefcase },
        { path: '/project-managers', label: 'Managers', icon: Users },
        { path: '/transaction-requests', label: 'Requests', icon: Coins },
        { path: '/bank-management', label: 'Banks', icon: Landmark },
        { path: '/fund-sources', label: 'Funds', icon: Wallet },
        { path: '/project-expenses', label: 'Expenses', icon: Receipt },
        { path: '/office-reports', label: 'Reports', icon: FileText },
        { path: '/modules', label: 'Back', icon: ArrowLeft }
      ]
    }
  } else {
    // Admin or Office
    if (activeModule === 'finance') {
      links = [
        { path: '/finance-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/finance-cashbook', label: 'Cash Book', icon: Receipt },
        { path: '/finance-salary', label: 'Salary', icon: Users },
        { path: '/finance-bank-cash', label: 'Bank & Cash', icon: Landmark },
        { path: '/bank-management', label: 'Banks', icon: Landmark },
        { path: '/fund-sources', label: 'Funds', icon: Wallet },
        { path: '/finance-reports', label: 'Reports', icon: FileText },
        { path: '/modules', label: 'Back', icon: ArrowLeft }
      ]
    } else if (activeModule === 'office') {
      links = [
        { path: '/office-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/office-projects', label: 'Projects', icon: Briefcase },
        { path: '/project-managers', label: 'Managers', icon: Users },
        { path: '/transaction-requests', label: 'Requests', icon: Coins },
        { path: '/bank-management', label: 'Banks', icon: Landmark },
        { path: '/fund-sources', label: 'Funds', icon: Wallet },
        { path: '/project-expenses', label: 'Expenses', icon: Receipt },
        { path: '/office-reports', label: 'Reports', icon: FileText },
        { path: '/modules', label: 'Back', icon: ArrowLeft }
      ]
    } else {
      links = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/properties', label: 'Properties', icon: Building2 },
        { path: '/properties/create', label: 'Add Property', icon: PlusCircle },
        { path: '/rent-property', label: 'Rent Property', icon: UserCheck },
        { path: '/rent-collection', label: 'Rent Collection', icon: Coins },
        { path: '/tenants', label: 'Tenants', icon: Users },
        { path: '/modules', label: 'Back', icon: ArrowLeft }
      ]
    }
  }

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 text-sm font-medium transition-all px-3 py-2 rounded-lg border border-transparent ${
      isActive
        ? 'text-primary bg-primary-50/80 border-primary-100 shadow-sm shadow-indigo-100/20 font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
    }`

  let logoTarget = "/modules"
  if (rawRole === 'Manager' || rawRole === 'admin' || rawRole === 'admin2') {
    logoTarget = activeModule === 'finance' 
      ? "/finance-dashboard" 
      : (activeModule === 'office' ? "/office-dashboard" : "/dashboard")
    
    if (rawRole === 'admin2' && activeModule === 'property') {
      logoTarget = "/office-dashboard"
    }
  } else if (rawRole === 'manager') {
    logoTarget = "/office-projects"
  } else if (rawRole === 'finance_manager') {
    logoTarget = "/finance-dashboard"
  } else {
    logoTarget = "/office-projects"
  }

  return (
    <nav className="glass-panel sticky top-0 z-50 w-full border-b backdrop-blur-md bg-white/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-lg text-white shadow-md shadow-indigo-200">
              <Building size={18} />
            </div>
            <Link to={logoTarget} className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent tracking-tight">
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
