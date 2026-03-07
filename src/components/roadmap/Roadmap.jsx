import { useState } from 'react'
import { Plus, Edit2, Trash2, Map } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import Modal from '../shared/Modal'
import ConfirmDialog from '../shared/ConfirmDialog'
import { useAddShortcut } from '../../hooks/useAddShortcut'

const QUARTERS = ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026', 'Q2 2026']
const CATEGORIES = ['Core Platform', 'AI/ML', 'Mobile', 'Integrations', 'Collaboration', 'Data Science', 'Platform', 'Ecosystem']
const STATUSES = ['completed', 'in_progress', 'planned', 'exploring', 'cancelled']
const STATUS_BADGE = { completed: 'badge-green', in_progress: 'badge-blue', planned: 'badge-purple', exploring: 'badge-cyan', cancelled: 'badge-gray' }

const EMPTY = { title: '', description: '', quarter: 'Q3 2025', status: 'planned', category: '', priority: 'medium', team: '' }

export default function Roadmap() {
  const { getAll, create, update, remove } = useData()
  const { addNotification } = useNotification()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [pendingDelete, setPendingDelete] = useState(null)

  const items = getAll('roadmap')

  const openAdd = () => { setEditing(null); setForm(EMPTY); setShowModal(true) }
  useAddShortcut(openAdd)
  const openEdit = (r) => { setEditing(r); setForm({ title: r.title, description: r.description || '', quarter: r.quarter, status: r.status, category: r.category || '', priority: r.priority || 'medium', team: r.team || '' }); setShowModal(true) }
  const handleSave = () => {
    if (!form.title || !form.quarter) return
    if (editing) { update('roadmap', editing.id, form); addNotification('Initiative updated', 'success') }
    else { create('roadmap', form); addNotification('Initiative added', 'success') }
    setShowModal(false)
  }
  const handleDelete = (id) => setPendingDelete(id)
  const confirmDelete = () => {
    remove('roadmap', pendingDelete)
    addNotification('Deleted', 'info')
    setPendingDelete(null)
  }

  const quarterGroups = QUARTERS.map(q => ({ q, items: items.filter(i => i.quarter === q) })).filter(g => g.items.length > 0)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Product Roadmap</h1>
          <p className="page-subtitle">Quarter-based initiative timeline with status tracking</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Initiative</button>
      </div>

      {/* Legend */}
      <div className="flex gap-3 mb-4" style={{ flexWrap: 'wrap' }}>
        {STATUSES.map(s => (
          <div key={s} className="flex items-center gap-2">
            <span className={`badge ${STATUS_BADGE[s]}`}>{s.replace('_', ' ')}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {quarterGroups.map(({ q, items: qItems }) => (
          <div key={q}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>{q}</div>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{qItems.length} initiative{qItems.length !== 1 ? 's' : ''}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
              {qItems.map(item => (
                <div key={item.id} className="card" style={{ borderLeft: `3px solid ${item.status === 'completed' ? 'var(--success)' : item.status === 'in_progress' ? 'var(--accent)' : item.status === 'exploring' ? 'var(--info)' : 'var(--border)'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <span className={`badge ${STATUS_BADGE[item.status] || 'badge-gray'}`}>{item.status.replace('_',' ')}</span>
                    <div className="flex gap-1">
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(item)}><Edit2 size={13} /></button>
                      <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(item.id)}><Trash2 size={13} /></button>
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, marginBottom: '6px' }}>{item.title}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>{item.description}</div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {item.category && <span className="chip" style={{ fontSize: '0.75rem' }}>{item.category}</span>}
                    {item.team && <span className="chip" style={{ fontSize: '0.75rem' }}>👥 {item.team}</span>}
                    {item.priority && <span className={`badge badge-${item.priority === 'high' ? 'red' : item.priority === 'medium' ? 'yellow' : 'gray'}`} style={{ fontSize: '0.72rem' }}>{item.priority}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        {quarterGroups.length === 0 && (
          <div className="card empty-state"><Map size={40} style={{ opacity: 0.3 }} /><h3>No roadmap items yet</h3></div>
        )}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          message="Delete this roadmap initiative? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Initiative' : 'Add Initiative'} onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save</button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" style={{ minHeight: '60px' }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Quarter</label>
                <select className="form-select" value={form.quarter} onChange={e => setForm(f => ({ ...f, quarter: e.target.value }))}>
                  {QUARTERS.map(q => <option key={q}>{q}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  <option value="">Select…</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Team</label><input className="form-input" value={form.team} onChange={e => setForm(f => ({ ...f, team: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                {['low','medium','high'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
