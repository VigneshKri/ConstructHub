import { useState } from 'react'
import { Plus, Edit2, Trash2, Users } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import Modal from '../shared/Modal'
import ConfirmDialog from '../shared/ConfirmDialog'
import './StakeholderMap.css'
import { useAddShortcut } from '../../hooks/useAddShortcut'

const STRATEGIES = {
  manage_closely: { label: 'Manage Closely', color: '#ef4444', bg: '#fef2f2' },
  keep_satisfied: { label: 'Keep Satisfied', color: '#3b82f6', bg: '#eff6ff' },
  keep_informed:  { label: 'Keep Informed',  color: '#22c55e', bg: '#f0fdf4' },
  monitor:        { label: 'Monitor',        color: '#94a3b8', bg: '#f8fafc' },
}

const EMPTY = { name: '', role: '', organization: '', interest: 50, influence: 50, notes: '' }

function autoStrategy(interest, influence) {
  if (interest >= 50 && influence >= 50) return 'manage_closely'
  if (interest < 50 && influence >= 50) return 'keep_satisfied'
  if (interest >= 50 && influence < 50) return 'keep_informed'
  return 'monitor'
}

export default function StakeholderMap() {
  const { getAll, create, update, remove } = useData()
  const { addNotification } = useNotification()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [hovered, setHovered] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const stakeholders = getAll('stakeholders')

  const openAdd = () => { setEditing(null); setForm(EMPTY); setShowModal(true) }
  useAddShortcut(openAdd)
  const openEdit = (s) => { setEditing(s); setForm({ name: s.name, role: s.role, organization: s.organization, interest: s.interest, influence: s.influence, notes: s.notes || '' }); setShowModal(true) }

  const handleSave = () => {
    if (!form.name.trim()) return
    const strategy = autoStrategy(Number(form.interest), Number(form.influence))
    const payload = { ...form, strategy, interest: Number(form.interest), influence: Number(form.influence) }
    if (editing) { update('stakeholders', editing.id, payload); addNotification('Stakeholder updated', 'success') }
    else { create('stakeholders', payload); addNotification('Stakeholder added', 'success') }
    setShowModal(false)
  }

  const handleDelete = (id) => setPendingDelete(id)
  const confirmDelete = () => {
    remove('stakeholders', pendingDelete)
    addNotification('Removed', 'info')
    setPendingDelete(null)
  }

  const computedStrategy = autoStrategy(Number(form.interest), Number(form.influence))

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stakeholder Map</h1>
          <p className="page-subtitle">Influence × Interest matrix — {stakeholders.length} stakeholders</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Stakeholder</button>
      </div>

      {/* Legend */}
      <div className="card mb-4" style={{ padding: '10px 16px' }}>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '0.8125rem' }}>
          {Object.entries(STRATEGIES).map(([k, v]) => (
            <span key={k} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: v.color, display: 'inline-block' }} />
              {v.label}
            </span>
          ))}
        </div>
      </div>

      {/* The Map */}
      <div className="card mb-4">
        <div className="sm-container">
          {/* Y-axis label */}
          <div className="sm-y-axis">
            <span className="sm-axis-edge">High</span>
            <span className="sm-axis-label">INFLUENCE</span>
            <span className="sm-axis-edge">Low</span>
          </div>

          {/* Plot area */}
          <div className="sm-plot">
            {/* Quadrant tints */}
            <div className="sm-quad sm-quad-tl" />
            <div className="sm-quad sm-quad-tr" />
            <div className="sm-quad sm-quad-bl" />
            <div className="sm-quad sm-quad-br" />

            {/* Dividers */}
            <div className="sm-divider-h" />
            <div className="sm-divider-v" />

            {/* Quadrant labels */}
            <span className="sm-qlabel sm-ql-tl">Keep Satisfied</span>
            <span className="sm-qlabel sm-ql-tr">Manage Closely</span>
            <span className="sm-qlabel sm-ql-bl">Monitor</span>
            <span className="sm-qlabel sm-ql-br">Keep Informed</span>

            {/* Stakeholder bubbles */}
            {stakeholders.map(s => {
              const strat = STRATEGIES[s.strategy] || STRATEGIES.monitor
              const initials = s.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
              return (
                <div
                  key={s.id}
                  className="sm-bubble"
                  style={{
                    left: `${Number(s.interest)}%`,
                    top: `${100 - Number(s.influence)}%`,
                    background: strat.bg,
                    border: `2px solid ${strat.color}`,
                  }}
                  onMouseEnter={() => setHovered(s.id)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => openEdit(s)}
                >
                  <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: strat.color }}>{initials}</span>
                  {hovered === s.id && (
                    <div className="sm-tooltip">
                      <div className="smt-name">{s.name}</div>
                      <div className="smt-role">{s.role}{s.organization ? ` · ${s.organization}` : ''}</div>
                      <div className="smt-strategy" style={{ color: strat.color }}>{strat.label}</div>
                      <div className="smt-meta">Interest {s.interest}% · Influence {s.influence}%</div>
                      {s.notes && <div className="smt-notes">{s.notes}</div>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* X-axis */}
          <div className="sm-x-axis">
            <span className="sm-axis-edge">Low</span>
            <span className="sm-axis-label">INTEREST</span>
            <span className="sm-axis-edge">High</span>
          </div>
        </div>
      </div>

      {/* Registry table */}
      <div className="card">
        <div className="card-header"><span className="card-title">Stakeholder Registry</span></div>
        <div style={{ overflowX: 'auto' }}>
          <table className="sm-table">
            <thead>
              <tr>
                <th>Name</th><th>Role</th><th>Organization</th>
                <th>Interest</th><th>Influence</th><th>Strategy</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stakeholders.map(s => {
                const strat = STRATEGIES[s.strategy] || STRATEGIES.monitor
                return (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                    <td>{s.role}</td>
                    <td>{s.organization}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ flex: 1, height: 5, background: 'var(--border)', borderRadius: 3, minWidth: 60 }}>
                          <div style={{ width: `${s.interest}%`, height: '100%', background: '#3b82f6', borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', minWidth: 28 }}>{s.interest}%</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ flex: 1, height: 5, background: 'var(--border)', borderRadius: 3, minWidth: 60 }}>
                          <div style={{ width: `${s.influence}%`, height: '100%', background: '#8b5cf6', borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', minWidth: 28 }}>{s.influence}%</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: strat.color, background: strat.bg, padding: '2px 8px', borderRadius: 99 }}>
                        {strat.label}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(s)}><Edit2 size={12} /></button>
                        <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(s.id)}><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!stakeholders.length && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              <Users size={36} style={{ display: 'block', margin: '0 auto 8px', opacity: 0.3 }} />
              No stakeholders yet. Add your first one.
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {pendingDelete && (
        <ConfirmDialog
          title="Remove Stakeholder"
          message="Remove this stakeholder from the map? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
      {/* Add/Edit Modal */}
      {showModal && (
        <Modal
          title={editing ? 'Edit Stakeholder' : 'Add Stakeholder'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={!form.name.trim()}>Save</button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <input className="form-input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} placeholder="e.g. Project Sponsor" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Organization</label>
              <input className="form-input" value={form.organization} onChange={e => setForm(f => ({ ...f, organization: e.target.value }))} placeholder="Company / department" />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Interest: {form.interest}%</label>
                <input type="range" min="0" max="100" value={form.interest} onChange={e => setForm(f => ({ ...f, interest: +e.target.value }))} style={{ width: '100%', cursor: 'pointer' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Influence: {form.influence}%</label>
                <input type="range" min="0" max="100" value={form.influence} onChange={e => setForm(f => ({ ...f, influence: +e.target.value }))} style={{ width: '100%', cursor: 'pointer' }} />
              </div>
            </div>
            <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: '0.8125rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Auto-strategy: </span>
              <span style={{ fontWeight: 600, color: STRATEGIES[computedStrategy].color }}>{STRATEGIES[computedStrategy].label}</span>
              <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>— based on Interest {form.interest}% / Influence {form.influence}%</span>
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-input" rows={3} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Engagement notes, concerns, history…" />
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
