import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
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

const token = localStorage.getItem('token')
if (token) setAuthToken(token)

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-slate-50/50 text-slate-800 relative overflow-x-hidden">
          {/* Background Blurs */}
          <div className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-indigo-300/20 to-violet-300/20 blur-[120px] -z-10 animate-pulse-slow" />
          <div className="absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-cyan-300/20 to-blue-300/20 blur-[120px] -z-10 animate-pulse-slow-reverse" />

          <Navbar />
          <main className="p-4 sm:p-6 max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Admin-only routes */}
              <Route path="/dashboard" element={<PrivateRoute allowedRoles={['admin']}><Dashboard /></PrivateRoute>} />
              <Route path="/properties" element={<PrivateRoute allowedRoles={['admin']}><Properties /></PrivateRoute>} />
              <Route path="/properties/create" element={<PrivateRoute allowedRoles={['admin']}><CreateProperty /></PrivateRoute>} />
              <Route path="/properties/:id" element={<PrivateRoute allowedRoles={['admin']}><PropertyDetail /></PrivateRoute>} />
              <Route path="/properties/:id/rent" element={<PrivateRoute allowedRoles={['admin']}><RentProperty /></PrivateRoute>} />
              <Route path="/rent-property" element={<PrivateRoute allowedRoles={['admin']}><RentProperty /></PrivateRoute>} />
              <Route path="/rent-collection" element={<PrivateRoute allowedRoles={['admin']}><RentCollection /></PrivateRoute>} />
              <Route path="/tenants" element={<PrivateRoute allowedRoles={['admin']}><Tenants /></PrivateRoute>} />
              <Route path="/tenants/:id" element={<PrivateRoute allowedRoles={['admin']}><TenantDetail /></PrivateRoute>} />
              <Route path="/settings" element={<PrivateRoute allowedRoles={['admin']}><Settings /></PrivateRoute>} />

              {/* Office routes — both admin and office */}
              <Route path="/office-projects" element={<PrivateRoute allowedRoles={['admin', 'office']}><OfficeProjects /></PrivateRoute>} />
              <Route path="/office-transactions" element={<PrivateRoute allowedRoles={['admin', 'office']}><OfficeTransaction /></PrivateRoute>} />
              <Route path="/bank-transactions" element={<PrivateRoute allowedRoles={['admin', 'office']}><BankTransaction /></PrivateRoute>} />

              {/* Unauthorized fallback */}
              <Route path="/unauthorized" element={
                <div className="max-w-lg mx-auto mt-20 text-center space-y-4">
                  <div className="text-6xl mb-2">🔒</div>
                  <h1 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h1>
                  <p className="text-slate-500 mb-6">You do not have administrative permission to view this resource.</p>
                  <Link to="/office-transactions" className="bg-primary text-white px-6 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors inline-block text-sm font-semibold">
                    Go to Office Ledger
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
