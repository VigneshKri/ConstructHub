import { useState } from 'react'
import { Plus, Edit2, Trash2, Wrench, Search } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import Modal from '../shared/Modal'
import ConfirmDialog from '../shared/ConfirmDialog'
import { useAddShortcut } from '../../hooks/useAddShortcut'

const TYPES = ['Heavy Equipment', 'Lifting Equipment', 'Vehicles', 'Inspection Equipment', 'Power Tools', 'Safety Equipment', 'Other']
const STATUSES = ['available', 'in_use', 'maintenance', 'retired']

const STATUS_BADGE = { available: 'badge-green', in_use: 'badge-blue', maintenance: 'badge-yellow', retired: 'badge-gray' }
const STATUS_LABEL = { available: 'Available', in_use: 'In Use', maintenance: 'Maintenance', retired: 'Retired' }

const EMPTY_FORM = { name: '', type: '', status: 'available', location: '', purchaseDate: '', value: '', lastMaintenance: '', nextMaintenance: '', serialNumber: '', assignedTo: '' }

export default function AssetManagement() {
  const { getAll, create, update, remove } = useData()
  const { addNotification } = useNotification()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [pendingDelete, setPendingDelete] = useState(null)

  const assets = getAll('assets')
  const filtered = assets.filter(a => {
    const matchSearch = !search || a.name?.toLowerCase().includes(search.toLowerCase()) || a.serialNumber?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || a.status === filterStatus
    return matchSearch && matchStatus
  })

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true) }
  useAddShortcut(openAdd)
  const openEdit = (a) => { setEditing(a); setForm({ name: a.name, type: a.type, status: a.status, location: a.location || '', purchaseDate: a.purchaseDate || '', value: a.value || '', lastMaintenance: a.lastMaintenance || '', nextMaintenance: a.nextMaintenance || '', serialNumber: a.serialNumber || '', assignedTo: a.assignedTo || '' }); setShowModal(true) }

  const handleSave = () => {
    if (!form.name || !form.type) return
    const data = { ...form, value: parseFloat(form.value) || 0 }
    if (editing) { update('assets', editing.id, data); addNotification('Asset updated', 'success') }
    else { create('assets', data); addNotification('Asset added', 'success') }
    setShowModal(false)
  }

  const handleDelete = (id) => setPendingDelete(id)
  const confirmDelete = () => {
    remove('assets', pendingDelete)
    addNotification('Asset removed', 'info')
    setPendingDelete(null)
  }

  const countByStatus = (s) => assets.filter(a => a.status === s).length

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Asset Management</h1>
          <p className="page-subtitle">Equipment tracking with status lifecycle</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Asset</button>
      </div>

      {/* Status pills */}
      <div className="flex gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
        {['all', ...STATUSES].map(s => (
          <button key={s} className={`btn btn-sm ${filterStatus === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilterStatus(s)}>
            {s === 'all' ? `All (${assets.length})` : `${STATUS_LABEL[s]} (${countByStatus(s)})`}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="card mb-4" style={{ padding: '12px 16px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: '32px' }} placeholder="Search by name or serial number…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Asset</th>
                <th>Type</th>
                <th>Status</th>
                <th>Location</th>
                <th>Value</th>
                <th>Next Maintenance</th>
                <th>Assigned To</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{a.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.serialNumber}</div>
                  </td>
                  <td><span className="chip">{a.type}</span></td>
                  <td><span className={`badge ${STATUS_BADGE[a.status] || 'badge-gray'}`}>{STATUS_LABEL[a.status] || a.status}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{a.location}</td>
                  <td>${(a.value || 0).toLocaleString()}</td>
                  <td style={{ color: a.nextMaintenance && new Date(a.nextMaintenance) < new Date() ? 'var(--danger)' : 'var(--text-secondary)' }}>
                    {a.nextMaintenance || '—'}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{a.assignedTo || '—'}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(a)}><Edit2 size={14} /></button>
                      <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(a.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr><td colSpan={8}><div className="empty-state"><Wrench /><h3>No assets found</h3></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pendingDelete && (
        <ConfirmDialog
          message="Delete this asset? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Asset' : 'Add Asset'} onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save</button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Type</label>
                <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                  <option value="">Select…</option>
                  {TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Location</label><input className="form-input" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Value ($)</label><input type="number" className="form-input" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Serial Number</label><input className="form-input" value={form.serialNumber} onChange={e => setForm(f => ({ ...f, serialNumber: e.target.value }))} /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Last Maintenance</label><input type="date" className="form-input" value={form.lastMaintenance} onChange={e => setForm(f => ({ ...f, lastMaintenance: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Next Maintenance</label><input type="date" className="form-input" value={form.nextMaintenance} onChange={e => setForm(f => ({ ...f, nextMaintenance: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Assigned To (Project)</label><input className="form-input" value={form.assignedTo} onChange={e => setForm(f => ({ ...f, assignedTo: e.target.value }))} /></div>
          </div>
        </Modal>
      )}
    </div>
  )
}
