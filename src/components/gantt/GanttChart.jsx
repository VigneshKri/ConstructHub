import { useMemo, useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import { exportProjectsPDF } from '../../utils/pdfExport'
import { Download, ZoomIn, ZoomOut } from 'lucide-react'
import './GanttChart.css'

const STATUS_COLORS = {
  in_progress: '#3b82f6',
  planning: '#8b5cf6',
  completed: '#22c55e',
  on_hold: '#f59e0b',
}
const STATUS_LABELS = {
  in_progress: 'In Progress',
  planning: 'Planning',
  completed: 'Completed',
  on_hold: 'On Hold',
}

function getMonths(minDate, maxDate) {
  const months = []
  const cur = new Date(minDate.getFullYear(), minDate.getMonth(), 1)
  const end = new Date(maxDate.getFullYear(), maxDate.getMonth() + 1, 1)
  while (cur < end) {
    months.push(new Date(cur))
    cur.setMonth(cur.getMonth() + 1)
  }
  return months
}

export default function GanttChart() {
  const { getAll } = useData()
  const { addNotification } = useNotification()
  const projects = getAll('projects')
  const [zoom, setZoom] = useState(1)

  const { minMs, totalMs, months } = useMemo(() => {
    const allDates = projects.flatMap(p => [
      p.startDate ? new Date(p.startDate).getTime() : null,
      p.endDate ? new Date(p.endDate).getTime() : null,
    ]).filter(Boolean)
    if (!allDates.length) return { minMs: Date.now(), totalMs: 1, months: [] }
    const rawMin = new Date(Math.min(...allDates))
    const rawMax = new Date(Math.max(...allDates))
    const minDate = new Date(rawMin.getFullYear(), rawMin.getMonth() - 1, 1)
    const maxDate = new Date(rawMax.getFullYear(), rawMax.getMonth() + 2, 1)
    return {
      minMs: minDate.getTime(),
      totalMs: maxDate.getTime() - minDate.getTime(),
      months: getMonths(minDate, maxDate),
    }
  }, [projects])

  const toPct = (dateStr) =>
    Math.max(0, Math.min(100, ((new Date(dateStr).getTime() - minMs) / totalMs) * 100))

  const todayPct = toPct(new Date())

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Gantt Chart</h1>
          <p className="page-subtitle">Project timeline — {projects.length} projects</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setZoom(z => Math.max(0.5, +(z - 0.25).toFixed(2)))}><ZoomOut size={14} /></button>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', minWidth: '36px', textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setZoom(z => Math.min(3, +(z + 0.25).toFixed(2)))}><ZoomIn size={14} /></button>
          <button className="btn btn-secondary btn-sm" onClick={() => { exportProjectsPDF(projects); addNotification('PDF exported', 'success') }}>
            <Download size={14} /> Export PDF
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="card mb-4" style={{ padding: '10px 16px' }}>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.8125rem' }}>
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <span key={k} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: STATUS_COLORS[k], display: 'inline-block' }} />
              {v}
            </span>
          ))}
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--danger)' }}>
            <span style={{ width: 2, height: 14, background: 'var(--danger)', display: 'inline-block', borderRadius: 1 }} />
            Today
          </span>
        </div>
      </div>

      <div className="card" style={{ overflow: 'auto', padding: 0 }}>
        <div style={{ minWidth: `${Math.max(720, 720 * zoom)}px` }}>
          {/* Month header row */}
          <div className="gantt-header">
            <div className="gantt-label-col" style={{ borderRight: '1px solid var(--border)' }} />
            <div className="gantt-timeline-area">
              {months.map((m, i) => (
                <div
                  key={i}
                  className="gantt-month-cell"
                  style={{ left: `${(i / months.length) * 100}%`, width: `${100 / months.length}%` }}
                >
                  {m.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}
                </div>
              ))}
              {todayPct >= 0 && todayPct <= 100 && (
                <div className="gantt-today" style={{ left: `${todayPct}%` }} />
              )}
            </div>
          </div>

          {/* Project rows */}
          {projects.map(p => {
            const hasBar = p.startDate && p.endDate
            const leftPct = hasBar ? toPct(p.startDate) : 0
            const widthPct = hasBar ? toPct(p.endDate) - leftPct : 0
            const color = STATUS_COLORS[p.status] || '#64748b'
            const prog = Math.min(100, p.progress || 0)

            return (
              <div key={p.id} className="gantt-row">
                <div className="gantt-label-col">
                  <div className="gantt-proj-name" title={p.name}>{p.name}</div>
                  <div className="gantt-proj-meta">{p.manager} · {STATUS_LABELS[p.status] || p.status}</div>
                </div>
                <div className="gantt-timeline-area gantt-row-bg">
                  {months.map((_, i) => (
                    <div key={i} className="gantt-gridline" style={{ left: `${(i / months.length) * 100}%` }} />
                  ))}
                  {todayPct >= 0 && todayPct <= 100 && (
                    <div className="gantt-today" style={{ left: `${todayPct}%` }} />
                  )}
                  {hasBar && widthPct > 0 && (
                    <div
                      className="gantt-bar-wrap"
                      style={{ left: `${Math.max(0, leftPct)}%`, width: `${Math.min(widthPct, 100 - Math.max(0, leftPct))}%` }}
                    >
                      <div className="gantt-bar-track" style={{ borderColor: color }}>
                        <div className="gantt-bar-fill" style={{ width: `${prog}%`, background: color }} />
                      </div>
                      <span className="gantt-bar-pct">{prog}%</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          {projects.length === 0 && (
            <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No projects with dates found. Add start and end dates to your projects.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
