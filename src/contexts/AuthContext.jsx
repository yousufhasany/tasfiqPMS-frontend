import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api, { setAuthToken } from '../services/api'

const AuthContext = createContext(null)

/**
 * Decode a JWT payload without verification (client-side only, for UI purposes).
 * The backend always re-validates the token on every request.
 */
function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)          // { id, role, name, email }
  const [propertyName, setPropertyName] = useState('Warehouse Rental')
  const [loading, setLoading] = useState(true)
  const [activeModule, setActiveModule] = useState(localStorage.getItem('activeModule') || 'property')

  const switchModule = (moduleName) => {
    localStorage.setItem('activeModule', moduleName)
    setActiveModule(moduleName)
  }

  const loadSettings = useCallback(async () => {
    try {
      const res = await api.get('/settings')
      if (res.data?.propertyName) setPropertyName(res.data.propertyName)
    } catch {
      // keep default
    }
  }, [])

  const initFromToken = useCallback(async (token) => {
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    setAuthToken(token)

    // Fast path: decode role from JWT payload
    const decoded = decodeJwtPayload(token)
    if (decoded?.id) {
      setUser({ id: decoded.id, role: decoded.role || 'admin' })
    }

    // Authoritative fetch from /me
    try {
      const res = await api.get('/auth/me')
      if (res.data) {
        setUser({ id: res.data._id, role: res.data.role || 'admin', name: res.data.name, email: res.data.email })
      }
    } catch {
      // token invalid — clear
      localStorage.removeItem('token')
      setAuthToken(null)
      setUser(null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('token')
    initFromToken(token)
    if (token) loadSettings()
  }, [initFromToken, loadSettings])

  const login = useCallback(async (token) => {
    localStorage.setItem('token', token)
    await initFromToken(token)
    await loadSettings()
  }, [initFromToken, loadSettings])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setAuthToken(null)
    setUser(null)
    window.location.href = '/login'
  }, [])

  const refreshSettings = useCallback(async () => {
    await loadSettings()
  }, [loadSettings])

  return (
    <AuthContext.Provider value={{ 
      user, 
      propertyName, 
      loading, 
      login, 
      logout, 
      refreshSettings,
      activeModule,
      switchModule
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
