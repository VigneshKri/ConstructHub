import { useState, useEffect } from 'react'
import { Activity, Plus, Edit2, Trash2 } from 'lucide-react'
import { getActivities } from '../../services/activityLog'
import { useData } from '../../contexts/DataContext'

const ACTION_META = {
  created: { Icon: Plus,   color: 'var(--success)', bg: 'var(--success-light)', label: 'Created' },
  updated: { Icon: Edit2,  color: 'var(--accent)',  bg: 'var(--accent-light)',  label: 'Updated' },
  deleted: { Icon: Trash2, color: 'var(--danger)',  bg: 'var(--danger-light)',  label: 'Deleted' },
}

function timeAgo(iso) {
  const secs = Math.floor((Date.now() - new Date(iso)) / 1000)
  if (secs < 60)  return 'just now'
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`
  return `${Math.floor(secs / 86400)}d ago`
}

export default function ActivityFeed({ maxItems = 8 }) {
  const { version } = useData()
  const [activities, setActivities] = useState([])

  useEffect(() => {
    setActivities(getActivities().slice(0, maxItems))
  }, [version, maxItems])

  if (!activities.length) {
    return (
      <div className="card" style={{ minHeight: '120px' }}>
        <div className="card-header">
          <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Activity size={15} /> Activity Feed
          </span>
        </div>
        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          No activity yet — start creating records to see the feed.
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Activity size={15} /> Activity Feed
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last {activities.length} events</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {activities.map((a) => {
          const meta = ACTION_META[a.action] || ACTION_META.updated
          const { Icon } = meta
          return (
            <div
              key={a.id}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '8px 4px',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <span style={{
                width: '26px', height: '26px', borderRadius: '50%',
                background: meta.bg, flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={12} color={meta.color} />
              </span>

              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>
                  {meta.label}{' '}
                  <span style={{ color: 'var(--text-secondary)' }}>{a.collectionLabel}</span>
                </span>
                {a.label && (
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginLeft: '4px' }}>
                    — {a.label}
                  </span>
                )}
              </div>

              <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                {timeAgo(a.timestamp)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
