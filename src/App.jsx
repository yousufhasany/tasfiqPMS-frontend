import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Properties from './pages/Properties'
import Tenants from './pages/Tenants'
import CreateProperty from './pages/CreateProperty'
import RentProperty from './pages/RentProperty'
import RentCollection from './pages/RentCollection'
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
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="p-4 sm:p-6">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/properties" element={<PrivateRoute><Properties /></PrivateRoute>} />
            <Route path="/properties/create" element={<PrivateRoute><CreateProperty /></PrivateRoute>} />
            <Route path="/properties/:id" element={<PrivateRoute><PropertyDetail /></PrivateRoute>} />
            <Route path="/properties/:id/rent" element={<PrivateRoute><RentProperty /></PrivateRoute>} />
            <Route path="/rent-property" element={<PrivateRoute><RentProperty /></PrivateRoute>} />
            <Route path="/rent-collection" element={<PrivateRoute><RentCollection /></PrivateRoute>} />
            <Route path="/tenants" element={<PrivateRoute><Tenants /></PrivateRoute>} />
            <Route path="/tenants/:id" element={<PrivateRoute><TenantDetail /></PrivateRoute>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
