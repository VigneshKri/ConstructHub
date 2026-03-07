import { useState } from 'react'
import { Plus, Edit2, Trash2, ShieldCheck } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import Modal from '../shared/Modal'
import ConfirmDialog from '../shared/ConfirmDialog'
import { useAddShortcut } from '../../hooks/useAddShortcut'

const TYPES = ['Permit', 'License', 'Certification', 'Insurance', 'Inspection Report', 'Other']
const STATUSES = ['active', 'expiring_soon', 'expired', 'pending', 'suspended']
const STATUS_BADGE = { active: 'badge-green', expiring_soon: 'badge-yellow', expired: 'badge-red', pending: 'badge-blue', suspended: 'badge-gray' }

const EMPTY = { title: '', type: '', status: 'active', issuedDate: '', expiryDate: '', authority: '', referenceNumber: '', project: '', notes: '' }

export default function Compliance() {
  const { getAll, create, update, remove } = useData()
  const { addNotification } = useNotification()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [filterStatus, setFilterStatus] = useState('all')
  const [pendingDelete, setPendingDelete] = useState(null)

  const items = getAll('compliance')
  const filtered = filterStatus === 'all' ? items : items.filter(c => c.status === filterStatus)

  const openAdd = () => { setEditing(null); setForm(EMPTY); setShowModal(true) }
  useAddShortcut(openAdd)
  const openEdit = (c) => { setEditing(c); setForm({ title: c.title, type: c.type, status: c.status, issuedDate: c.issuedDate || '', expiryDate: c.expiryDate || '', authority: c.authority || '', referenceNumber: c.referenceNumber || '', project: c.project || '', notes: c.notes || '' }); setShowModal(true) }

  const handleSave = () => {
    if (!form.title || !form.type) return
    if (editing) { update('compliance', editing.id, form); addNotification('Record updated', 'success') }
    else { create('compliance', form); addNotification('Record added', 'success') }
    setShowModal(false)
  }

  const handleDelete = (id) => setPendingDelete(id)
  const confirmDelete = () => {
    remove('compliance', pendingDelete)
    addNotification('Record deleted', 'info')
    setPendingDelete(null)
  }

  const daysUntilExpiry = (d) => {
    if (!d) return null
    return Math.round((new Date(d) - new Date()) / (1000 * 60 * 60 * 24))
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Compliance</h1>
          <p className="page-subtitle">Permit and certification tracking with expiry alerts</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Record</button>
      </div>

      {/* Summary */}
      <div className="grid-3 mb-4">
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success)' }}>{items.filter(c => c.status === 'active').length}</div>
          <div className="text-sm text-secondary">Active</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--warning)' }}>{items.filter(c => c.status === 'expiring_soon').length}</div>
          <div className="text-sm text-secondary">Expiring Soon</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--danger)' }}>{items.filter(c => c.status === 'expired' || c.status === 'suspended').length}</div>
          <div className="text-sm text-secondary">Expired / Suspended</div>
        </div>
      </div>

      <div className="flex gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
        {['all', ...STATUSES].map(s => (
          <button key={s} className={`btn btn-sm ${filterStatus === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilterStatus(s)}>
            {s === 'all' ? `All (${items.length})` : `${s.replace('_', ' ')} (${items.filter(c => c.status === s).length})`}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '14px' }}>
        {filtered.map(c => {
          const days = daysUntilExpiry(c.expiryDate)
          return (
            <div key={c.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, marginBottom: '4px' }}>{c.title}</div>
                  <div className="flex gap-2">
                    <span className={`badge ${STATUS_BADGE[c.status] || 'badge-gray'}`}>{c.status?.replace('_', ' ')}</span>
                    <span className="badge badge-gray">{c.type}</span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(c)}><Edit2 size={13} /></button>
                  <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(c.id)}><Trash2 size={13} /></button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                {c.authority && <span>🏛 {c.authority}</span>}
                {c.referenceNumber && <span>📄 Ref: {c.referenceNumber}</span>}
                {c.project && <span>🏗 {c.project}</span>}
                {c.expiryDate && (
                  <span style={{ color: days !== null && days < 30 ? 'var(--danger)' : days !== null && days < 60 ? 'var(--warning)' : 'inherit' }}>
                    ⏰ Expires: {c.expiryDate} {days !== null ? `(${days > 0 ? `in ${days} days` : `${Math.abs(days)} days ago`})` : ''}
                  </span>
                )}
                {c.notes && <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>📝 {c.notes}</span>}
              </div>
            </div>
          )
        })}
        {!filtered.length && (
          <div className="card empty-state" style={{ gridColumn: '1/-1' }}>
            <ShieldCheck size={40} style={{ opacity: 0.3 }} />
            <h3>No compliance records</h3>
          </div>
        )}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          message="Delete this compliance record? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {showModal && (
        <Modal size="lg" title={editing ? 'Edit Record' : 'Add Compliance Record'} onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save</button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Type</label>
                <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                  <option value="">Select…</option>{TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Issued Date</label><input type="date" className="form-input" value={form.issuedDate} onChange={e => setForm(f => ({ ...f, issuedDate: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Expiry Date</label><input type="date" className="form-input" value={form.expiryDate} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Issuing Authority</label><input className="form-input" value={form.authority} onChange={e => setForm(f => ({ ...f, authority: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Reference Number</label><input className="form-input" value={form.referenceNumber} onChange={e => setForm(f => ({ ...f, referenceNumber: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Project</label><input className="form-input" value={form.project} onChange={e => setForm(f => ({ ...f, project: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Notes</label><textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
          </div>
        </Modal>
      )}
    </div>
  )
}
