import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Properties from './pages/Properties'
import Tenants from './pages/Tenants'
import CreateProperty from './pages/CreateProperty'
import RentProperty from './pages/RentProperty'
import RentCollection from './pages/RentCollection'
import OfficeTransaction from './pages/OfficeTransaction'
import BankTransaction from './pages/BankTransaction'
import OfficeProjects from './pages/OfficeProjects'
import Settings from './pages/Settings'
import Navbar from './components/Navbar'
import PrivateRoute from './components/PrivateRoute'
import { setAuthToken } from './services/api'
import PropertyDetail from './pages/PropertyDetail'
import TenantDetail from './pages/TenantDetail'

// New page imports
import ModulesHome from './pages/ModulesHome'
import OfficeDashboard from './pages/OfficeDashboard'
import ProjectManagers from './pages/ProjectManagers'
import TransactionRequests from './pages/TransactionRequests'
import BankManagement from './pages/BankManagement'
import FundSources from './pages/FundSources'
import ProjectExpenses from './pages/ProjectExpenses'
import OfficeReports from './pages/OfficeReports'

// Finance page imports
import FinanceDashboard from './pages/FinanceDashboard'
import FinanceCashBook from './pages/FinanceCashBook'
import FinanceSalary from './pages/FinanceSalary'
import FinanceBankCash from './pages/FinanceBankCash'
import FinanceReports from './pages/FinanceReports'

// User Management import
import UserManagement from './pages/UserManagement'

const token = localStorage.getItem('token')
if (token) setAuthToken(token)

function RootRedirect() {
  const token = localStorage.getItem('token')
  const { user, loading } = useAuth()

  if (!token) return <Navigate to="/login" replace />
  if (loading) return null

  const role = user?.role || '';

  if (role === 'admin' || role === 'admin2' || role === 'Manager') {
    return <Navigate to="/modules" replace />
  } else if (role === 'manager') {
    return <Navigate to="/office-projects" replace />
  } else if (role === 'finance_manager') {
    return <Navigate to="/finance-dashboard" replace />
  } else {
    return <Navigate to="/office-projects" replace />
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-slate-50/50 text-slate-800 relative overflow-x-hidden">
          {/* Background Blurs */}
          <div className="hidden md:block absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-indigo-300/20 to-violet-300/20 blur-[120px] -z-10 animate-pulse-slow" />
          <div className="hidden md:block absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-cyan-300/20 to-blue-300/20 blur-[120px] -z-10 animate-pulse-slow-reverse" />

          <Navbar />
          <main className="p-4 sm:p-6 max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/login" element={<Login />} />

              {/* Module selection page */}
              <Route path="/modules" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'Manager']}><ModulesHome /></PrivateRoute>} />

              {/* Property Management routes (Admin & Manager, no Admin2) */}
              <Route path="/dashboard" element={<PrivateRoute allowedRoles={['admin', 'Manager']}><Dashboard /></PrivateRoute>} />
              <Route path="/properties" element={<PrivateRoute allowedRoles={['admin', 'Manager']}><Properties /></PrivateRoute>} />
              <Route path="/properties/create" element={<PrivateRoute allowedRoles={['admin', 'Manager']}><CreateProperty /></PrivateRoute>} />
              <Route path="/properties/:id" element={<PrivateRoute allowedRoles={['admin', 'Manager']}><PropertyDetail /></PrivateRoute>} />
              <Route path="/properties/:id/rent" element={<PrivateRoute allowedRoles={['admin', 'Manager']}><RentProperty /></PrivateRoute>} />
              <Route path="/rent-property" element={<PrivateRoute allowedRoles={['admin', 'Manager']}><RentProperty /></PrivateRoute>} />
              <Route path="/rent-collection" element={<PrivateRoute allowedRoles={['admin', 'Manager']}><RentCollection /></PrivateRoute>} />
              <Route path="/tenants" element={<PrivateRoute allowedRoles={['admin', 'Manager']}><Tenants /></PrivateRoute>} />
              <Route path="/tenants/:id" element={<PrivateRoute allowedRoles={['admin', 'Manager']}><TenantDetail /></PrivateRoute>} />
              <Route path="/settings" element={<PrivateRoute allowedRoles={['admin', 'admin2']}><Settings /></PrivateRoute>} />
              <Route path="/users" element={<PrivateRoute allowedRoles={['admin', 'admin2']}><UserManagement /></PrivateRoute>} />

              {/* Office Management routes */}
              <Route path="/office-dashboard" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'office', 'Manager']}><OfficeDashboard /></PrivateRoute>} />
              <Route path="/office-projects" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'office', 'Manager', 'manager']}><OfficeProjects /></PrivateRoute>} />
              <Route path="/project-managers" element={<PrivateRoute allowedRoles={['admin', 'admin2']}><ProjectManagers /></PrivateRoute>} />
              <Route path="/transaction-requests" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'Manager']}><TransactionRequests /></PrivateRoute>} />
              <Route path="/office-transactions" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'office', 'Manager']}><OfficeTransaction /></PrivateRoute>} />
              <Route path="/bank-transactions" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'office', 'Manager']}><BankTransaction /></PrivateRoute>} />
              <Route path="/bank-management" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'office', 'Manager', 'finance_manager']}><BankManagement /></PrivateRoute>} />
              <Route path="/fund-sources" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'office', 'Manager', 'finance_manager']}><FundSources /></PrivateRoute>} />
              <Route path="/project-expenses" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'office', 'Manager', 'manager']}><ProjectExpenses /></PrivateRoute>} />
              <Route path="/office-reports" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'office', 'Manager']}><OfficeReports /></PrivateRoute>} />

              {/* Finance Module routes */}
              <Route path="/finance-dashboard" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'finance_manager', 'Manager']}><FinanceDashboard /></PrivateRoute>} />
              <Route path="/finance-cashbook" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'finance_manager', 'Manager']}><FinanceCashBook /></PrivateRoute>} />
              <Route path="/finance-salary" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'finance_manager', 'Manager']}><FinanceSalary /></PrivateRoute>} />
              <Route path="/finance-bank-cash" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'finance_manager', 'Manager']}><FinanceBankCash /></PrivateRoute>} />
              <Route path="/finance-reports" element={<PrivateRoute allowedRoles={['admin', 'admin2', 'finance_manager', 'Manager']}><FinanceReports /></PrivateRoute>} />

              {/* Unauthorized fallback */}
              <Route path="/unauthorized" element={
                <div className="max-w-lg mx-auto mt-20 text-center space-y-4">
                  <div className="text-6xl mb-2">🔒</div>
                  <h1 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h1>
                  <p className="text-slate-500 mb-6">You do not have administrative permission to view this resource.</p>
                  <Link to="/office-projects" className="bg-primary text-white px-6 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors inline-block text-sm font-semibold">
                    Go to Projects Dashboard
                  </Link>
                </div>
              } />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}
