import { createContext, useContext, useState, useEffect } from 'react'
import { PERMISSIONS } from '../utils/permissions'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('constructhub_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const login = (selectedUser) => {
    localStorage.setItem('constructhub_user', JSON.stringify(selectedUser))
    setUser(selectedUser)
  }

  const logout = () => {
    localStorage.removeItem('constructhub_user')
    setUser(null)
  }

  const hasPermission = (permission) => {
    if (!user) return false
    const allowed = PERMISSIONS[permission]
    return allowed ? allowed.includes(user.role) : false
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, hasPermission, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
