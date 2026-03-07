import { useState } from 'react'
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts'
import { Plus, Edit2, Trash2, Target, TrendingUp, CheckCircle2 } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import Modal from '../shared/Modal'
import ConfirmDialog from '../shared/ConfirmDialog'
import { useAddShortcut } from '../../hooks/useAddShortcut'

const EMPTY_GOAL = { title: '', description: '', owner: '', dueDate: '', keyResults: [] }
const EMPTY_KR = { title: '', current: 0, target: 100, unit: '%' }

function ProgressRing({ value, size = 56, stroke = 5 }) {
  const r = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.min(100, Math.max(0, Number(value) || 0))
  const offset = circ - (pct / 100) * circ
  const color = pct >= 70 ? 'var(--success)' : pct >= 40 ? 'var(--warning)' : 'var(--danger)'
  return (
    <svg width={size} height={size} style={{ display: 'block' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" style={{ transform: 'rotate(-90deg)', transformOrigin: `${size/2}px ${size/2}px`, transition: 'stroke-dashoffset 0.4s' }} />
      <text x={size / 2} y={size / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">{pct}%</text>
    </svg>
  )
}

export default function GoalTracking() {
  const { getAll, create, update, remove } = useData()
  const { addNotification } = useNotification()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_GOAL)
  const [pendingDelete, setPendingDelete] = useState(null)

  const goals = getAll('goals')
  const allCheckins = getAll('okr_checkins')

  // Check-in state
  const [showCheckin, setShowCheckin] = useState(null) // { goalId, krTitle, krTarget, krUnit }
  const [checkinForm, setCheckinForm] = useState({ value: '', note: '' })

  const getKRCheckins = (goalId, krTitle) =>
    allCheckins
      .filter(c => c.goalId === goalId && c.krTitle === krTitle)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .slice(-10)

  const openCheckin = (goal, kr) => {
    setShowCheckin({ goalId: goal.id, krTitle: kr.title, krTarget: kr.target, krUnit: kr.unit })
    setCheckinForm({ value: String(kr.current ?? ''), note: '' })
  }

  const handleAddCheckin = () => {
    if (!showCheckin || checkinForm.value === '') return
    const newValue = Number(checkinForm.value)
    create('okr_checkins', { goalId: showCheckin.goalId, krTitle: showCheckin.krTitle, value: newValue, note: checkinForm.note })
    // Update the KR current value in the goal
    const goal = goals.find(g => g.id === showCheckin.goalId)
    if (goal) {
      const updatedKRs = (goal.keyResults || []).map(k =>
        k.title === showCheckin.krTitle ? { ...k, current: newValue } : k
      )
      update('goals', goal.id, { keyResults: updatedKRs })
    }
    addNotification('Check-in logged', 'success')
    setShowCheckin(null)
  }

  const overallPct = (goal) => {
    const krs = goal.keyResults || []
    if (!krs.length) return 0
    return Math.round(krs.reduce((sum, kr) => sum + Math.min(100, (kr.current / (kr.target || 1)) * 100), 0) / krs.length)
  }

  const openAdd = () => { setEditing(null); setForm({ ...EMPTY_GOAL, keyResults: [{ ...EMPTY_KR }] }); setShowModal(true) }
  useAddShortcut(openAdd)
  const openEdit = (g) => { setEditing(g); setForm({ title: g.title, description: g.description || '', owner: g.owner || '', dueDate: g.dueDate || '', keyResults: g.keyResults?.map(k => ({ ...k })) || [] }); setShowModal(true) }

  const addKR = () => setForm(f => ({ ...f, keyResults: [...f.keyResults, { ...EMPTY_KR }] }))
  const removeKR = (i) => setForm(f => ({ ...f, keyResults: f.keyResults.filter((_, idx) => idx !== i) }))
  const updateKR = (i, field, val) => setForm(f => ({ ...f, keyResults: f.keyResults.map((kr, idx) => idx === i ? { ...kr, [field]: val } : kr) }))

  const handleSave = () => {
    if (!form.title) return
    if (editing) { update('goals', editing.id, form); addNotification('Goal updated', 'success') }
    else { create('goals', form); addNotification('Goal created', 'success') }
    setShowModal(false)
  }
  const handleDelete = (id) => setPendingDelete(id)
  const confirmDelete = () => {
    remove('goals', pendingDelete)
    addNotification('Deleted', 'info')
    setPendingDelete(null)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Goal Tracking</h1>
          <p className="page-subtitle">OKRs — Objectives &amp; Key Results</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Goal</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {goals.map(goal => {
          const pct = overallPct(goal)
          const krs = goal.keyResults || []
          return (
            <div key={goal.id} className="card">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                <ProgressRing value={pct} size={64} stroke={6} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '2px' }}>{goal.title}</div>
                      {goal.description && <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>{goal.description}</div>}
                      <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {goal.owner && <span>Owner: {goal.owner}</span>}
                        {goal.dueDate && <span>Due: {goal.dueDate}</span>}
                        <span>{krs.length} Key Result{krs.length !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(goal)}><Edit2 size={13} /></button>
                      <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(goal.id)}><Trash2 size={13} /></button>
                    </div>
                  </div>
                  {krs.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                      {krs.map((kr, i) => {
                        const krPct = Math.min(100, Math.round((kr.current / (kr.target || 1)) * 100))
                        const barColor = krPct >= 70 ? 'var(--success)' : krPct >= 40 ? 'var(--warning)' : 'var(--danger)'
                        const history = getKRCheckins(goal.id, kr.title)
                        const sparkData = history.map(c => ({ v: c.value }))
                        return (
                          <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', padding: '10px 12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem', marginBottom: '6px' }}>
                              <span style={{ fontWeight: 500 }}>{kr.title}</span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {sparkData.length >= 2 && (
                                  <ResponsiveContainer width={90} height={28}>
                                    <LineChart data={sparkData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
                                      <Line type="monotone" dataKey="v" stroke={barColor} strokeWidth={1.5} dot={false} />
                                      <Tooltip
                                        contentStyle={{ fontSize: '0.7rem', padding: '3px 8px', background: 'var(--bg-card)', border: '1px solid var(--border)' }}
                                        formatter={v => [`${v} ${kr.unit}`, 'Value']}
                                      />
                                    </LineChart>
                                  </ResponsiveContainer>
                                )}
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                                  {kr.current}/{kr.target} {kr.unit}
                                </span>
                                <button
                                  className="btn btn-ghost btn-icon btn-sm"
                                  title="Log check-in"
                                  onClick={() => openCheckin(goal, kr)}
                                  style={{ color: 'var(--accent)', flexShrink: 0 }}
                                >
                                  <TrendingUp size={13} />
                                </button>
                              </div>
                            </div>
                            <div className="progress-bar">
                              <div className="progress-fill" style={{ width: `${krPct}%`, background: barColor }} />
                            </div>
                            {history.length > 0 && (
                              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <CheckCircle2 size={10} />
                                {history.length} check-in{history.length !== 1 ? 's' : ''} · Last: {history[history.length - 1].value} {kr.unit}
                                {history[history.length - 1].note && ` — "${history[history.length - 1].note}"`}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
        {goals.length === 0 && <div className="card empty-state"><Target size={40} style={{ opacity: 0.3 }} /><h3>No goals yet</h3></div>}
      </div>

      {/* Check-in Modal */}
      {showCheckin && (
        <Modal
          title={`Log Check-in: ${showCheckin.krTitle.length > 50 ? showCheckin.krTitle.slice(0, 50) + '…' : showCheckin.krTitle}`}
          onClose={() => setShowCheckin(null)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowCheckin(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddCheckin} disabled={checkinForm.value === ''}>Save Check-in</button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Current Value ({showCheckin.krUnit})</label>
              <input
                type="number"
                className="form-input"
                value={checkinForm.value}
                onChange={e => setCheckinForm(f => ({ ...f, value: e.target.value }))}
                placeholder={`e.g. ${showCheckin.krTarget}`}
                autoFocus
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Target: {showCheckin.krTarget} {showCheckin.krUnit}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Note (optional)</label>
              <input className="form-input" value={checkinForm.note} onChange={e => setCheckinForm(f => ({ ...f, note: e.target.value }))} placeholder="What drove progress? Any blockers?" />
            </div>
          </div>
        </Modal>
      )}

      {pendingDelete && (
        <ConfirmDialog
          message="Delete this goal and all its key results? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Goal' : 'New Goal'} size="lg" onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save</button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group"><label className="form-label">Objective Title</label><input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" style={{ minHeight: '54px' }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Owner</label><input className="form-input" value={form.owner} onChange={e => setForm(f => ({ ...f, owner: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Due Date</label><input type="date" className="form-input" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} /></div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" style={{ margin: 0 }}>Key Results</label>
                <button className="btn btn-ghost btn-sm" onClick={addKR}><Plus size={12} /> Add KR</button>
              </div>
              {form.keyResults.map((kr, i) => (
                <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: '6px', padding: '10px', marginBottom: '8px' }}>
                  <div className="form-group" style={{ marginBottom: '8px' }}><input className="form-input" placeholder="Key result title" value={kr.title} onChange={e => updateKR(i, 'title', e.target.value)} /></div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input type="number" className="form-input" placeholder="Current" value={kr.current} onChange={e => updateKR(i, 'current', Number(e.target.value))} style={{ width: '90px' }} />
                    <span style={{ color: 'var(--text-muted)' }}>/</span>
                    <input type="number" className="form-input" placeholder="Target" value={kr.target} onChange={e => updateKR(i, 'target', Number(e.target.value))} style={{ width: '90px' }} />
                    <input className="form-input" placeholder="Unit" value={kr.unit} onChange={e => updateKR(i, 'unit', e.target.value)} style={{ width: '70px' }} />
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)', marginLeft: 'auto' }} onClick={() => removeKR(i)}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
