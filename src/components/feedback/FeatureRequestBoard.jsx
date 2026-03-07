import { useState } from 'react'
import { Plus, Edit2, Trash2, ThumbsUp, Lightbulb } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import { useAuth } from '../../contexts/AuthContext'
import Modal from '../shared/Modal'
import ConfirmDialog from '../shared/ConfirmDialog'
import { useAddShortcut } from '../../hooks/useAddShortcut'

const STATUSES = ['Under Review', 'Planned', 'In Progress', 'Completed', 'Declined']
const STATUS_BADGE = { 'Under Review': 'badge-cyan', 'Planned': 'badge-purple', 'In Progress': 'badge-blue', 'Completed': 'badge-green', 'Declined': 'badge-gray' }
const EMPTY = { title: '', description: '', reach: '', impact: '', confidence: '', effort: '', status: 'Under Review', requestedBy: '' }

function riceScore(r) {
  const reach = Number(r.reach) || 0
  const impact = Number(r.impact) || 0
  const confidence = Number(r.confidence) || 0
  const effort = Number(r.effort) || 1
  return Math.round((reach * impact * (confidence / 100)) / effort)
}

export default function FeatureRequestBoard() {
  const { getAll, create, update, remove } = useData()
  const { addNotification } = useNotification()
  const { user } = useAuth()
  const [statusFilter, setStatusFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [sortBy, setSortBy] = useState('rice')
  const [pendingDelete, setPendingDelete] = useState(null)

  const features = getAll('features')
  const filtered = features
    .filter(f => statusFilter === 'all' || f.status === statusFilter)
    .map(f => ({ ...f, riceScore: riceScore(f), votes: f.votes || 0, voters: f.voters || [] }))
    .sort((a, b) => sortBy === 'rice' ? b.riceScore - a.riceScore : (b.votes - a.votes) || (b.riceScore - a.riceScore))

  const handleVote = (feature) => {
    const voters = feature.voters || []
    if (voters.includes(user.id)) return addNotification('Already voted', 'warning')
    update('features', feature.id, { votes: (feature.votes || 0) + 1, voters: [...voters, user.id] })
    addNotification('Vote recorded!', 'success')
  }

  const openAdd = () => { setEditing(null); setForm(EMPTY); setShowModal(true) }
  useAddShortcut(openAdd)
  const openEdit = (f) => { setEditing(f); setForm({ title: f.title, description: f.description || '', reach: f.reach || '', impact: f.impact || '', confidence: f.confidence || '', effort: f.effort || '', status: f.status || 'Under Review', requestedBy: f.requestedBy || '' }); setShowModal(true) }
  const handleSave = () => {
    if (!form.title) return
    if (editing) { update('features', editing.id, form); addNotification('Updated', 'success') }
    else { create('features', { ...form, votes: 0, voters: [] }); addNotification('Feature request added', 'success') }
    setShowModal(false)
  }
  const handleDelete = (id) => setPendingDelete(id)
  const confirmDelete = () => {
    remove('features', pendingDelete)
    addNotification('Deleted', 'info')
    setPendingDelete(null)
  }

  const totalRice = filtered.reduce((s, f) => s + f.riceScore, 0)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Feature Request Board</h1>
          <p className="page-subtitle">RICE scoring — Reach × Impact × Confidence / Effort</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Request</button>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
        <div className="filter-pills">
          {['all', ...STATUSES].map(s => (
            <button key={s} className={`filter-pill ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>{s === 'all' ? 'All' : s}</button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.8125rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Sort:</span>
          <button className={`filter-pill ${sortBy === 'rice' ? 'active' : ''}`} onClick={() => setSortBy('rice')}>RICE</button>
          <button className={`filter-pill ${sortBy === 'votes' ? 'active' : ''}`} onClick={() => setSortBy('votes')}>Votes</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {filtered.map((feat, idx) => (
          <div key={feat.id} className="card" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            {/* Rank */}
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: idx < 3 ? 'var(--accent)' : 'var(--bg-secondary)', color: idx < 3 ? '#fff' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem', flexShrink: 0 }}>
              {idx + 1}
            </div>
            {/* Vote */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: '44px' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => handleVote(feat)} style={{ padding: '4px', borderRadius: '8px' }}><ThumbsUp size={16} /></button>
              <span style={{ fontWeight: 700, fontSize: '1rem', lineHeight: 1 }}>{feat.votes}</span>
            </div>
            {/* Content */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 700, marginBottom: '2px' }}>{feat.title}</div>
                  {feat.description && <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>{feat.description}</div>}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '0.75rem' }}>
                    <span className={`badge ${STATUS_BADGE[feat.status] || 'badge-gray'}`}>{feat.status}</span>
                    {feat.requestedBy && <span style={{ color: 'var(--text-muted)' }}>by {feat.requestedBy}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {/* RICE breakdown */}
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--accent)', lineHeight: 1 }}>{feat.riceScore}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>RICE</div>
                  </div>
                  <div className="flex gap-1">
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(feat)}><Edit2 size={13} /></button>
                    <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(feat.id)}><Trash2 size={13} /></button>
                  </div>
                </div>
              </div>
              {/* RICE details */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>Reach: <b>{feat.reach || '-'}</b></span>
                <span>Impact: <b>{feat.impact || '-'}</b></span>
                <span>Confidence: <b>{feat.confidence ? feat.confidence + '%' : '-'}</b></span>
                <span>Effort: <b>{feat.effort || '-'}</b></span>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="card empty-state"><Lightbulb size={40} style={{ opacity: 0.3 }} /><h3>No feature requests</h3></div>}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          message="Delete this feature request? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Feature Request' : 'New Feature Request'} size="lg" onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save</button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" style={{ minHeight: '60px' }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div style={{ background: 'var(--bg-secondary)', borderRadius: '8px', padding: '12px' }}>
              <div style={{ fontWeight: 600, fontSize: '0.8125rem', marginBottom: '8px' }}>RICE Scoring</div>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Reach (users/quarter)</label><input type="number" className="form-input" value={form.reach} onChange={e => setForm(f => ({ ...f, reach: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">Impact (0.25–3)</label><input type="number" step="0.25" className="form-input" value={form.impact} onChange={e => setForm(f => ({ ...f, impact: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">Confidence (%)</label><input type="number" className="form-input" value={form.confidence} onChange={e => setForm(f => ({ ...f, confidence: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">Effort (person-months)</label><input type="number" step="0.5" className="form-input" value={form.effort} onChange={e => setForm(f => ({ ...f, effort: e.target.value }))} /></div>
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--accent)', fontWeight: 600 }}>
                RICE Score: {riceScore(form)}
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Requested By</label><input className="form-input" value={form.requestedBy} onChange={e => setForm(f => ({ ...f, requestedBy: e.target.value }))} /></div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
