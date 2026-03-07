import { useEffect, useRef } from 'react'
import { X, Bell, CheckCheck, AlertTriangle, Info, CheckCircle, XCircle } from 'lucide-react'
import { useNotification } from '../../contexts/NotificationContext'

const TYPE_ICON = { warning: AlertTriangle, info: Info, success: CheckCircle, error: XCircle }
const TYPE_COLOR = { warning: 'var(--warning)', info: 'var(--info)', success: 'var(--success)', error: 'var(--danger)' }

export default function NotificationDrawer({ onClose }) {
  const { alerts, markAlertRead, clearAlerts, unreadCount } = useNotification()
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const sorted = [...alerts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return (
    <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 300, background: 'rgba(0,0,0,0.3)', display: 'flex', justifyContent: 'flex-end' }}>
      <div ref={ref} style={{
        width: '360px', maxWidth: '100vw', height: '100%', background: 'var(--bg-card)',
        borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.15)', animation: 'slideInRight 0.2s ease'
      }}>
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell size={18} />
            <span style={{ fontWeight: 700 }}>Notifications</span>
            {unreadCount > 0 && <span className="badge badge-red">{unreadCount} new</span>}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {alerts.length > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={clearAlerts} title="Clear all">
                <CheckCheck size={14} /> Clear all
              </button>
            )}
            <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}><X size={16} /></button>
          </div>
        </div>

        {/* Alert list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {sorted.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', color: 'var(--text-muted)', gap: '8px' }}>
              <Bell size={32} style={{ opacity: 0.3 }} />
              <span>No notifications</span>
            </div>
          ) : (
            sorted.map(alert => {
              const Icon = TYPE_ICON[alert.type] || Info
              const color = TYPE_COLOR[alert.type] || 'var(--text-secondary)'
              return (
                <div key={alert.id}
                  onClick={() => markAlertRead(alert.id)}
                  style={{
                    padding: '12px 20px', cursor: 'pointer', borderBottom: '1px solid var(--border)',
                    background: alert.read ? 'transparent' : 'var(--accent-soft)',
                    transition: 'background 0.2s'
                  }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <Icon size={16} style={{ color, flexShrink: 0, marginTop: '2px' }} />
                    <div style={{ flex: 1 }}>
                      {alert.title && <div style={{ fontWeight: alert.read ? 400 : 600, fontSize: '0.875rem', marginBottom: '2px' }}>{alert.title}</div>}
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{alert.message}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {new Date(alert.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    {!alert.read && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: '4px' }} />}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
      <style>{`@keyframes slideInRight { from { transform: translateX(100%) } to { transform: translateX(0) } }`}</style>
    </div>
  )
}
