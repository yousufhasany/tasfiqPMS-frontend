import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

/**
 * PrivateRoute — protects routes by:
 * 1. Requiring authentication (token must exist)
 * 2. Optionally restricting by role (allowedRoles prop)
 *
 * Usage:
 *   <PrivateRoute>...</PrivateRoute>                          // any authenticated user
 *   <PrivateRoute allowedRoles={['admin']}>...</PrivateRoute> // admin only
 */
export default function PrivateRoute({ children, allowedRoles }) {
  const token = localStorage.getItem('token')
  const { user, loading } = useAuth()

  if (!token) return <Navigate to="/login" replace />

  // While loading user role, render nothing (avoids flash redirects)
  if (loading) return null

  if (allowedRoles && user) {
    const userRoleLower = (user.role || '').toLowerCase();
    const isAllowed = allowedRoles.some(role => role.toLowerCase() === userRoleLower);
    if (!isAllowed) {
      return <Navigate to="/unauthorized" replace />
    }
  }

  return children
}
