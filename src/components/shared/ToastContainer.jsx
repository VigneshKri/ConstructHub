import { useNotification } from '../../contexts/NotificationContext'
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react'

const ICONS = {
  success: <CheckCircle size={18} color="var(--success)" />,
  error: <AlertCircle size={18} color="var(--danger)" />,
  warning: <AlertTriangle size={18} color="var(--warning)" />,
  info: <Info size={18} color="var(--accent)" />,
}

export default function ToastContainer() {
  const { notifications, removeNotification } = useNotification()
  if (!notifications.length) return null

  return (
    <div className="toast-container">
      {notifications.map(n => (
        <div key={n.id} className="toast">
          {ICONS[n.type] || ICONS.info}
          <span style={{ flex: 1, fontSize: '0.875rem' }}>{n.message}</span>
          <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}
            onClick={() => removeNotification(n.id)}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
