import { useState } from 'react'
import { Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import Modal from '../shared/Modal'
import ConfirmDialog from '../shared/ConfirmDialog'
import { useAddShortcut } from '../../hooks/useAddShortcut'

const CATEGORIES = ['Geotechnical', 'Supply Chain', 'Financial', 'Environmental', 'Regulatory', 'Safety', 'Technical', 'Contractual', 'Other']
const SEVERITIES = ['low', 'medium', 'high']
const LIKELIHOODS = ['low', 'medium', 'high']
const STATUSES = ['open', 'in_progress', 'monitoring', 'resolved']

const SEVERITY_BADGE = { high: 'badge-red', medium: 'badge-yellow', low: 'badge-green' }
const STATUS_BADGE = { open: 'badge-red', in_progress: 'badge-blue', monitoring: 'badge-yellow', resolved: 'badge-green' }

const EMPTY = { title: '', category: '', severity: 'medium', likelihood: 'medium', status: 'open', mitigation: '', owner: '', project: '' }

const SCORE = { low: 1, medium: 2, high: 3 }

export default function RiskRegister() {
  const { getAll, create, update, remove } = useData()
  const { addNotification } = useNotification()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [filterStatus, setFilterStatus] = useState('all')
  const [pendingDelete, setPendingDelete] = useState(null)

  const risks = getAll('risks')
  const filtered = filterStatus === 'all' ? risks : risks.filter(r => r.status === filterStatus)

  const openAdd = () => { setEditing(null); setForm(EMPTY); setShowModal(true) }
  useAddShortcut(openAdd)
  const openEdit = (r) => { setEditing(r); setForm({ title: r.title, category: r.category, severity: r.severity, likelihood: r.likelihood, status: r.status, mitigation: r.mitigation || '', owner: r.owner || '', project: r.project || '' }); setShowModal(true) }

  const handleSave = () => {
    if (!form.title || !form.category) return
    if (editing) { update('risks', editing.id, form); addNotification('Risk updated', 'success') }
    else { create('risks', form); addNotification('Risk added', 'success') }
    setShowModal(false)
  }

  const handleDelete = (id) => setPendingDelete(id)
  const confirmDelete = () => {
    remove('risks', pendingDelete)
    addNotification('Risk deleted', 'info')
    setPendingDelete(null)
  }

  const riskScore = (r) => SCORE[r.severity] * SCORE[r.likelihood]
  const riskLevel = (score) => score >= 6 ? 'Critical' : score >= 4 ? 'High' : score >= 2 ? 'Medium' : 'Low'
  const riskColor = (score) => score >= 6 ? 'var(--danger)' : score >= 4 ? 'var(--warning)' : score >= 2 ? 'var(--accent)' : 'var(--success)'

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Risk Register</h1>
          <p className="page-subtitle">Severity × likelihood scoring with mitigation tracking</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Risk</button>
      </div>

      {/* Summary */}
      <div className="grid-4 mb-4">
        {[['Critical', 6, 9], ['High', 4, 5], ['Medium', 2, 3], ['Low', 1, 1]].map(([label, min, max]) => {
          const count = risks.filter(r => { const s = riskScore(r); return s >= min && s <= max }).length
          return (
            <div key={label} className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: riskColor(min) }}>{count}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{label}</div>
            </div>
          )
        })}
      </div>

      <div className="flex gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
        {['all', ...STATUSES].map(s => (
          <button key={s} className={`btn btn-sm ${filterStatus === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilterStatus(s)}>
            {s === 'all' ? `All (${risks.length})` : `${s.replace('_',' ')} (${risks.filter(r => r.status === s).length})`}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Risk</th>
                <th>Category</th>
                <th>Severity</th>
                <th>Likelihood</th>
                <th>Score</th>
                <th>Status</th>
                <th>Owner</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const score = riskScore(r)
                return (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.title}</div>
                      {r.mitigation && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', maxWidth: '300px' }}>↳ {r.mitigation.slice(0, 80)}{r.mitigation.length > 80 ? '…' : ''}</div>}
                    </td>
                    <td><span className="chip">{r.category}</span></td>
                    <td><span className={`badge ${SEVERITY_BADGE[r.severity]}`}>{r.severity}</span></td>
                    <td><span className={`badge ${SEVERITY_BADGE[r.likelihood]}`}>{r.likelihood}</span></td>
                    <td>
                      <span style={{ fontWeight: 800, fontSize: '1rem', color: riskColor(score) }}>{score}</span>
                      <span style={{ fontSize: '0.75rem', color: riskColor(score), marginLeft: '4px' }}>({riskLevel(score)})</span>
                    </td>
                    <td><span className={`badge ${STATUS_BADGE[r.status]}`}>{r.status?.replace('_', ' ')}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{r.owner}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(r)}><Edit2 size={14} /></button>
                        <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(r.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {!filtered.length && (
                <tr><td colSpan={8}><div className="empty-state"><AlertTriangle /><h3>No risks found</h3></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pendingDelete && (
        <ConfirmDialog
          message="Delete this risk? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {showModal && (
        <Modal size="lg" title={editing ? 'Edit Risk' : 'Add Risk'} onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save</button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group"><label className="form-label">Risk Title</label><input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  <option value="">Select…</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Project</label><input className="form-input" value={form.project} onChange={e => setForm(f => ({ ...f, project: e.target.value }))} /></div>
            </div>
            <div className="grid-3">
              <div className="form-group"><label className="form-label">Severity</label>
                <select className="form-select" value={form.severity} onChange={e => setForm(f => ({ ...f, severity: e.target.value }))}>
                  {SEVERITIES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Likelihood</label>
                <select className="form-select" value={form.likelihood} onChange={e => setForm(f => ({ ...f, likelihood: e.target.value }))}>
                  {LIKELIHOODS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group"><label className="form-label">Owner</label><input className="form-input" value={form.owner} onChange={e => setForm(f => ({ ...f, owner: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Mitigation Strategy</label><textarea className="form-textarea" value={form.mitigation} onChange={e => setForm(f => ({ ...f, mitigation: e.target.value }))} /></div>
          </div>
        </Modal>
      )}
    </div>
  )
}
