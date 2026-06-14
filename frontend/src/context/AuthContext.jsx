import { createContext, useContext, useState, useCallback } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

let _token = null
try {
  _token = sessionStorage.getItem('dms_token')
} catch {}

export function getToken() { return _token }
export function setToken(t) { _token = t }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('dms_user')) } catch { return null }
  })

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { token, ...userData } = res.data
    _token = token
    setUser(userData)
    sessionStorage.setItem('dms_token', token)
    sessionStorage.setItem('dms_user', JSON.stringify(userData))
    return userData
  }, [])

  const register = useCallback(async (name, email, password, role) => {
    const res = await api.post('/auth/register', { name, email, password, role })
    const { token, ...userData } = res.data
    _token = token
    setUser(userData)
    sessionStorage.setItem('dms_token', token)
    sessionStorage.setItem('dms_user', JSON.stringify(userData))
    return userData
  }, [])

  const logout = useCallback(() => {
    _token = null
    setUser(null)
    sessionStorage.removeItem('dms_token')
    sessionStorage.removeItem('dms_user')
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
