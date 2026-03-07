import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useNotification } from '../../contexts/NotificationContext'
import Modal from '../shared/Modal'
import ConfirmDialog from '../shared/ConfirmDialog'
import { useAddShortcut } from '../../hooks/useAddShortcut'
import { Tag, Zap, Bug, Shield, RefreshCw, ArrowRight, Plus, Edit2, Trash2 } from 'lucide-react'

const TYPE_ICON = { feature: Zap, bugfix: Bug, security: Shield, improvement: RefreshCw }
const TYPE_BADGE = { feature: 'badge-blue', bugfix: 'badge-red', security: 'badge-purple', improvement: 'badge-green' }
const CHANGE_TYPES = ['feature', 'bugfix', 'improvement', 'security']
const RELEASE_TYPES = ['major', 'minor', 'patch']
const EMPTY_FORM = { version: '', date: new Date().toISOString().split('T')[0], type: 'minor', summary: '', changes: [{ type: 'feature', text: '' }] }

export default function ReleaseNotes() {
  const { getAll, create, update, remove } = useData()
  const { hasPermission } = useAuth()
  const { addNotification } = useNotification()
  const canManage = hasPermission('manage_changelog')

  const [typeFilter, setTypeFilter] = useState('all')
  const [expanded, setExpanded] = useState({})
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [pendingDelete, setPendingDelete] = useState(null)

  const releases = getAll('releases').sort((a, b) => new Date(b.date) - new Date(a.date))
  const allTypes = [...new Set(releases.flatMap(r => (r.changes || []).map(c => c.type)))]

  const toggle = (id) => setExpanded(e => ({ ...e, [id]: !e[id] }))

  const filteredReleases = releases.map(r => ({
    ...r,
    changes: typeFilter === 'all' ? (r.changes || []) : (r.changes || []).filter(c => c.type === typeFilter)
  })).filter(r => r.changes.length > 0)

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true) }
  useAddShortcut(openAdd)
  const openEdit = (r) => {
    setEditing(r)
    setForm({ version: r.version, date: r.date, type: r.type, summary: r.summary || '', changes: r.changes?.map(c => ({ ...c })) || [{ type: 'feature', text: '' }] })
    setShowModal(true)
  }

  const addChange = () => setForm(f => ({ ...f, changes: [...f.changes, { type: 'feature', text: '' }] }))
  const removeChange = (i) => setForm(f => ({ ...f, changes: f.changes.filter((_, idx) => idx !== i) }))
  const updateChange = (i, field, val) => setForm(f => ({ ...f, changes: f.changes.map((c, idx) => idx === i ? { ...c, [field]: val } : c) }))

  const handleSave = () => {
    if (!form.version || !form.date) return
    const payload = { ...form, changes: form.changes.filter(c => c.text.trim()) }
    if (editing) { update('releases', editing.id, payload); addNotification('Release updated', 'success') }
    else { create('releases', payload); addNotification('Release added', 'success') }
    setShowModal(false)
  }

  const handleDelete = (id) => setPendingDelete(id)
  const confirmDelete = () => {
    remove('releases', pendingDelete)
    addNotification('Release deleted', 'info')
    setPendingDelete(null)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Release Notes</h1>
          <p className="page-subtitle">Versioned changelog — all product updates</p>
        </div>
        {canManage && (
          <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Release</button>
        )}
      </div>

      {/* Filter */}
      <div className="filter-pills mb-4">
        {['all', ...allTypes].map(t => (
          <button key={t} className={`filter-pill ${typeFilter === t ? 'active' : ''}`} onClick={() => setTypeFilter(t)}>
            {t === 'all' ? 'All Types' : t}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filteredReleases.map((release, latestIdx) => {
          const shouldShow = latestIdx === 0 ? (expanded[release.id] !== false) : !!expanded[release.id]
          return (
            <div key={release.id} className="card" style={{ borderLeft: release.type === 'major' ? '3px solid var(--accent)' : '3px solid var(--border)' }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', flex: 1 }} onClick={() => toggle(release.id)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Tag size={15} />
                    <span style={{ fontWeight: 800, fontFamily: 'monospace', fontSize: '1rem' }}>v{release.version}</span>
                  </div>
                  {release.type === 'major' && <span className="badge badge-purple">Major</span>}
                  {release.type === 'minor' && <span className="badge badge-blue">Minor</span>}
                  {release.type === 'patch' && <span className="badge badge-gray">Patch</span>}
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    {new Date(release.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{release.changes.length} changes</span>
                  {canManage && (
                    <>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(release)}><Edit2 size={13} /></button>
                      <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(release.id)}><Trash2 size={13} /></button>
                    </>
                  )}
                  <ArrowRight size={14} style={{ transform: shouldShow ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => toggle(release.id)} />
                </div>
              </div>

              {release.summary && (
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '8px' }}>{release.summary}</div>
              )}

              {shouldShow && (
                <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {release.changes.map((change, i) => {
                    const Icon = TYPE_ICON[change.type] || Tag
                    return (
                      <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '8px', borderRadius: '6px', background: 'var(--bg-secondary)' }}>
                        <span className={`badge ${TYPE_BADGE[change.type] || 'badge-gray'}`} style={{ display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}>
                          <Icon size={11} />{change.type}
                        </span>
                        <span style={{ fontSize: '0.875rem', lineHeight: 1.5 }}>{change.text}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}

        {filteredReleases.length === 0 && (
          <div className="card empty-state">
            <Tag size={40} style={{ opacity: 0.3 }} />
            <h3>No releases match this filter</h3>
          </div>
        )}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          message="Delete this release? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {showModal && (
        <Modal title={editing ? `Edit v${editing.version}` : 'New Release'} size="lg" onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save Release</button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Version (e.g. 2.4.0)</label>
                <input className="form-input" placeholder="1.0.0" value={form.version} onChange={e => setForm(f => ({ ...f, version: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Release Date</label>
                <input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Release Type</label>
              <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {RELEASE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Summary (optional)</label>
              <textarea className="form-textarea" style={{ minHeight: '54px' }} value={form.summary} onChange={e => setForm(f => ({ ...f, summary: e.target.value }))} />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" style={{ margin: 0 }}>Changes</label>
                <button className="btn btn-ghost btn-sm" onClick={addChange}><Plus size={12} /> Add Change</button>
              </div>
              {form.changes.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                  <select className="form-select" style={{ width: '130px', flexShrink: 0 }} value={c.type} onChange={e => updateChange(i, 'type', e.target.value)}>
                    {CHANGE_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                  <input className="form-input" placeholder="Describe this change…" value={c.text} onChange={e => updateChange(i, 'text', e.target.value)} />
                  <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)', flexShrink: 0 }} onClick={() => removeChange(i)}>✕</button>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

