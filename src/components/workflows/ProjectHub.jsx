import { useState } from 'react'
import { Plus, Edit2, Trash2, FolderOpen } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import Modal from '../shared/Modal'
import ConfirmDialog from '../shared/ConfirmDialog'
import { useAddShortcut } from '../../hooks/useAddShortcut'

const PHASES = ['Feasibility', 'Design', 'Procurement', 'Construction', 'Commissioning', 'Handover']
const STATUSES = { planning: 'badge-blue', in_progress: 'badge-green', on_hold: 'badge-yellow', completed: 'badge-gray' }
const PRIORITIES = ['low', 'medium', 'high']

const EMPTY = { name: '', phase: 'Construction', status: 'planning', budget: '', spent: '', startDate: '', endDate: '', manager: '', location: '', progress: 0, priority: 'medium' }

export default function ProjectHub() {
  const { getAll, create, update, remove } = useData()
  const { addNotification } = useNotification()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [filterStatus, setFilterStatus] = useState('all')
  const [pendingDelete, setPendingDelete] = useState(null)

  const projects = getAll('projects')
  const filtered = filterStatus === 'all' ? projects : projects.filter(p => p.status === filterStatus)

  const openAdd = () => { setEditing(null); setForm(EMPTY); setShowModal(true) }
  useAddShortcut(openAdd)
  const openEdit = (p) => { setEditing(p); setForm({ name: p.name, phase: p.phase, status: p.status, budget: p.budget, spent: p.spent, startDate: p.startDate || '', endDate: p.endDate || '', manager: p.manager || '', location: p.location || '', progress: p.progress || 0, priority: p.priority || 'medium' }); setShowModal(true) }

  const handleSave = () => {
    if (!form.name) return
    const data = { ...form, budget: parseFloat(form.budget) || 0, spent: parseFloat(form.spent) || 0, progress: parseInt(form.progress) || 0 }
    if (editing) { update('projects', editing.id, data); addNotification('Project updated', 'success') }
    else { create('projects', data); addNotification('Project created', 'success') }
    setShowModal(false)
  }

  const handleDelete = (id) => setPendingDelete(id)
  const confirmDelete = () => {
    remove('projects', pendingDelete)
    addNotification('Project deleted', 'info')
    setPendingDelete(null)
  }

  const statKeys = ['all', 'planning', 'in_progress', 'on_hold', 'completed']
  const priorityColor = { high: 'var(--danger)', medium: 'var(--warning)', low: 'var(--success)' }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Project Hub</h1>
          <p className="page-subtitle">Kanban-style project tracking across phases</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> New Project</button>
      </div>

      <div className="flex gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
        {statKeys.map(s => (
          <button key={s} className={`btn btn-sm ${filterStatus === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilterStatus(s)}>
            {s === 'all' ? `All (${projects.length})` : `${s.replace('_', ' ')} (${projects.filter(p => p.status === s).length})`}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {filtered.map(p => (
          <div key={p.id} className="card" style={{ borderTop: `3px solid ${priorityColor[p.priority] || 'var(--accent)'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: '4px' }}>{p.name}</div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <span className={`badge ${STATUSES[p.status] || 'badge-gray'}`}>{p.status?.replace('_', ' ')}</span>
                  <span className="badge badge-gray">{p.phase}</span>
                </div>
              </div>
              <div className="flex gap-1">
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(p)}><Edit2 size={13} /></button>
                <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(p.id)}><Trash2 size={13} /></button>
              </div>
            </div>

            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '3px', marginBottom: '12px' }}>
              {p.manager && <span>👤 {p.manager}</span>}
              {p.location && <span>📍 {p.location}</span>}
              {p.endDate && <span>📅 Due {p.endDate}</span>}
            </div>

            <div style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.8125rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Progress</span>
                <span style={{ fontWeight: 700 }}>{p.progress}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${p.progress}%`, background: p.progress >= 100 ? 'var(--success)' : p.progress >= 50 ? 'var(--accent)' : 'var(--warning)' }} />
              </div>
            </div>

            {p.budget > 0 && (
              <div style={{ display: 'flex', gap: '16px', borderTop: '1px solid var(--border)', paddingTop: '10px', fontSize: '0.8125rem' }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Budget</span><br /><strong>${(p.budget/1000).toFixed(0)}k</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Spent</span><br /><strong style={{ color: p.spent > p.budget ? 'var(--danger)' : 'var(--text-primary)' }}>${(p.spent/1000).toFixed(0)}k</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Remaining</span><br /><strong style={{ color: 'var(--success)' }}>${((p.budget - p.spent)/1000).toFixed(0)}k</strong></div>
              </div>
            )}
          </div>
        ))}
        {!filtered.length && (
          <div className="card empty-state" style={{ gridColumn: '1/-1' }}>
            <FolderOpen size={40} style={{ opacity: 0.3 }} />
            <h3>No projects found</h3>
          </div>
        )}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          message="Delete this project? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {showModal && (
        <Modal size="lg" title={editing ? 'Edit Project' : 'New Project'} onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save</button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group"><label className="form-label">Project Name</label><input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Phase</label>
                <select className="form-select" value={form.phase} onChange={e => setForm(f => ({ ...f, phase: e.target.value }))}>
                  {PHASES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  {['planning','in_progress','on_hold','completed'].map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Budget ($)</label><input type="number" className="form-input" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Spent ($)</label><input type="number" className="form-input" value={form.spent} onChange={e => setForm(f => ({ ...f, spent: e.target.value }))} /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Start Date</label><input type="date" className="form-input" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">End Date</label><input type="date" className="form-input" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Manager</label><input className="form-input" value={form.manager} onChange={e => setForm(f => ({ ...f, manager: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Location</label><input className="form-input" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Progress (%)</label><input type="number" className="form-input" min="0" max="100" value={form.progress} onChange={e => setForm(f => ({ ...f, progress: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Priority</label>
                <select className="form-select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
