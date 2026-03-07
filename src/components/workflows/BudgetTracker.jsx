import { useState, useMemo } from 'react'
import { Plus, Edit2, Trash2, TrendingUp, TrendingDown, DollarSign, Download } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import { exportBudgetPDF } from '../../utils/pdfExport'
import Modal from '../shared/Modal'
import ConfirmDialog from '../shared/ConfirmDialog'
import { useAddShortcut } from '../../hooks/useAddShortcut'

const CATEGORIES = ['Labor', 'Materials', 'Equipment', 'Subcontractors', 'Permits & Compliance', 'Design & Architecture', 'Contingency', 'Other']
const STATUS_OPTIONS = ['on_track', 'over_budget', 'under_budget']

export default function BudgetTracker() {
  const { getAll, create, update, remove } = useData()
  const { addNotification } = useNotification()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ category: '', description: '', allocated: '', spent: '', status: 'on_track' })
  const [pendingDelete, setPendingDelete] = useState(null)

  const budgets = getAll('budgets')

  const totals = useMemo(() => {
    const allocated = budgets.reduce((s, b) => s + (b.allocated || 0), 0)
    const spent = budgets.reduce((s, b) => s + (b.spent || 0), 0)
    const variance = allocated - spent
    const utilPct = allocated > 0 ? ((spent / allocated) * 100).toFixed(1) : 0
    return { allocated, spent, variance, utilPct }
  }, [budgets])

  const openAdd = () => { setEditing(null); setForm({ category: '', description: '', allocated: '', spent: '', status: 'on_track' }); setShowModal(true) }
  useAddShortcut(openAdd)
  const openEdit = (b) => { setEditing(b); setForm({ category: b.category, description: b.description, allocated: b.allocated, spent: b.spent, status: b.status }); setShowModal(true) }

  const handleSave = () => {
    if (!form.category || !form.allocated) return
    const allocated = parseFloat(form.allocated) || 0
    const spent = parseFloat(form.spent) || 0
    const status = spent > allocated ? 'over_budget' : spent < allocated * 0.85 ? 'under_budget' : 'on_track'
    const data = { ...form, allocated, spent, status }
    if (editing) {
      update('budgets', editing.id, data)
      addNotification('Budget item updated', 'success')
    } else {
      create('budgets', data)
      addNotification('Budget item added', 'success')
    }
    setShowModal(false)
  }

  const handleDelete = (id) => setPendingDelete(id)
  const confirmDelete = () => {
    remove('budgets', pendingDelete)
    addNotification('Budget item deleted', 'info')
    setPendingDelete(null)
  }

  const exportCSV = () => {
    const rows = [['Category', 'Description', 'Allocated', 'Spent', 'Variance', 'Status'], ...budgets.map(b => [b.category, b.description, b.allocated, b.spent, b.allocated - b.spent, b.status])]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'budget.csv'; a.click()
  }

  const statusBadge = { over_budget: 'badge-red', on_track: 'badge-green', under_budget: 'badge-blue' }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Budget Tracker</h1>
          <p className="page-subtitle">Line-item budgets with variance analysis</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary btn-sm" onClick={exportCSV}><Download size={14} /> Export CSV</button>
          <button className="btn btn-secondary btn-sm" onClick={() => { exportBudgetPDF(budgets); addNotification('PDF exported', 'success') }}><Download size={14} /> Export PDF</button>
          <button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Item</button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid-3 mb-4">
        <SummaryCard label="Total Allocated" value={`$${totals.allocated.toLocaleString()}`} color="blue" />
        <SummaryCard label="Total Spent" value={`$${totals.spent.toLocaleString()}`} sub={`${totals.utilPct}% utilized`} color={totals.utilPct > 95 ? 'red' : totals.utilPct > 80 ? 'yellow' : 'green'} />
        <SummaryCard label="Budget Variance" value={`${totals.variance >= 0 ? '+' : ''}$${totals.variance.toLocaleString()}`} color={totals.variance >= 0 ? 'green' : 'red'} icon={totals.variance >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />} />
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Description</th>
                <th>Allocated</th>
                <th>Spent</th>
                <th>Variance</th>
                <th>Utilization</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {budgets.map(b => {
                const variance = b.allocated - b.spent
                const pct = b.allocated > 0 ? ((b.spent / b.allocated) * 100).toFixed(1) : 0
                return (
                  <tr key={b.id}>
                    <td><strong>{b.category}</strong></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{b.description}</td>
                    <td>${b.allocated?.toLocaleString()}</td>
                    <td>${b.spent?.toLocaleString()}</td>
                    <td style={{ color: variance >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                      {variance >= 0 ? '+' : ''}${variance.toLocaleString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '120px' }}>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%`, background: pct > 100 ? 'var(--danger)' : pct > 85 ? 'var(--warning)' : 'var(--accent)' }} />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', minWidth: '32px' }}>{pct}%</span>
                      </div>
                    </td>
                    <td><span className={`badge ${statusBadge[b.status] || 'badge-gray'}`}>{b.status?.replace('_', ' ')}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(b)}><Edit2 size={14} /></button>
                        <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(b.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {pendingDelete && (
        <ConfirmDialog
          message="Delete this budget item? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Budget Item' : 'Add Budget Item'} onClose={() => setShowModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save</button></>}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                <option value="">Select category…</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input className="form-input" placeholder="Budget line description…" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Allocated ($)</label>
                <input type="number" className="form-input" value={form.allocated} onChange={e => setForm(f => ({ ...f, allocated: e.target.value }))} min="0" />
              </div>
              <div className="form-group">
                <label className="form-label">Spent ($)</label>
                <input type="number" className="form-input" value={form.spent} onChange={e => setForm(f => ({ ...f, spent: e.target.value }))} min="0" />
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function SummaryCard({ label, value, sub, color, icon }) {
  const bg = { blue: 'var(--accent-light)', green: 'var(--success-light)', red: 'var(--danger-light)', yellow: 'var(--warning-light)' }
  const fg = { blue: 'var(--accent)', green: 'var(--success)', red: 'var(--danger)', yellow: 'var(--warning)' }
  return (
    <div className="card" style={{ borderTop: `3px solid ${fg[color] || fg.blue}` }}>
      <div className="text-sm text-secondary">{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
        {icon && <span style={{ color: fg[color] }}>{icon}</span>}
        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: fg[color] }}>{value}</span>
      </div>
      {sub && <div className="text-xs text-muted mt-1">{sub}</div>}
    </div>
  )
}
