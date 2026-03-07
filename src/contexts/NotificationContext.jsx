import { createContext, useContext, useState, useCallback } from 'react'

const NotificationContext = createContext(null)

let nextId = 1

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const [alerts, setAlerts] = useState([]) // system alerts (bell icon)

  const addNotification = useCallback((msg, type = 'info', duration = 4000) => {
    const id = nextId++
    const note = { id, message: msg, type }
    setNotifications(prev => [...prev, note])
    if (duration > 0) {
      setTimeout(() => removeNotification(id), duration)
    }
    return id
  }, [])

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const addAlert = useCallback((alert) => {
    setAlerts(prev => {
      const exists = prev.some(a => a.id === alert.id)
      if (exists) return prev
      return [{ ...alert, read: false, timestamp: new Date().toISOString() }, ...prev]
    })
  }, [])

  const markAlertRead = useCallback((id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a))
  }, [])

  const markAllRead = useCallback(() => {
    setAlerts(prev => prev.map(a => ({ ...a, read: true })))
  }, [])

  const clearAlerts = useCallback(() => setAlerts([]), [])

  const unreadCount = alerts.filter(a => !a.read).length

  return (
    <NotificationContext.Provider value={{
      notifications, addNotification, removeNotification,
      alerts, addAlert, markAlertRead, markAllRead, clearAlerts, unreadCount
    }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotification = () => {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotification must be used inside NotificationProvider')
  return ctx
}
