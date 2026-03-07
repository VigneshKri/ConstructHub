import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import { useAuth } from '../../contexts/AuthContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { MessageSquare } from 'lucide-react'

const SCORE_LABELS = { detractor: 'Detractor', passive: 'Passive', promoter: 'Promoter' }
const SCORE_COLORS = { detractor: 'var(--danger)', passive: 'var(--warning)', promoter: 'var(--success)' }

function classify(score) {
  if (score <= 6) return 'detractor'
  if (score <= 8) return 'passive'
  return 'promoter'
}

export default function NPSSurvey() {
  const { getAll, create } = useData()
  const { addNotification } = useNotification()
  const { user } = useAuth()
  const [score, setScore] = useState(null)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const responses = getAll('nps')

  // Compute NPS
  const pct = (type) => responses.length ? (responses.filter(r => classify(r.score) === type).length / responses.length) * 100 : 0
  const nps = Math.round(pct('promoter') - pct('detractor'))
  const npsColor = nps >= 50 ? 'var(--success)' : nps >= 0 ? 'var(--warning)' : 'var(--danger)'

  // Score distribution for chart
  const distribution = Array.from({ length: 11 }, (_, i) => ({
    score: i, count: responses.filter(r => r.score === i).length
  }))

  // By role
  const byRole = ['product_owner', 'site_supervisor', 'contractor', 'field_inspector'].map(role => {
    const roleResps = responses.filter(r => r.role === role)
    if (!roleResps.length) return null
    const roleNps = Math.round(
      (roleResps.filter(r => classify(r.score) === 'promoter').length / roleResps.length) * 100 -
      (roleResps.filter(r => classify(r.score) === 'detractor').length / roleResps.length) * 100
    )
    return { role: role.replace('_', ' '), nps: roleNps, count: roleResps.length }
  }).filter(Boolean)

  const handleSubmit = () => {
    if (score === null) return addNotification('Please select a score', 'warning')
    create('nps', { score, comment, role: user.role, userId: user.id, date: new Date().toISOString() })
    setSubmitted(true)
    addNotification('Thank you for your feedback!', 'success')
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">NPS Survey</h1>
          <p className="page-subtitle">Net Promoter Score — measure user satisfaction</p>
        </div>
      </div>

      {/* NPS Score Card */}
      <div className="kpi-grid mb-4">
        <div className="kpi-card">
          <div className="kpi-label">Net Promoter Score</div>
          <div className="kpi-value" style={{ color: npsColor, fontSize: '2.5rem' }}>{nps}</div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{responses.length} responses</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label" style={{ color: 'var(--success)' }}>Promoters</div>
          <div className="kpi-value" style={{ color: 'var(--success)' }}>{pct('promoter').toFixed(1)}%</div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{responses.filter(r => classify(r.score) === 'promoter').length} users</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label" style={{ color: 'var(--warning)' }}>Passives</div>
          <div className="kpi-value" style={{ color: 'var(--warning)' }}>{pct('passive').toFixed(1)}%</div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{responses.filter(r => classify(r.score) === 'passive').length} users</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label" style={{ color: 'var(--danger)' }}>Detractors</div>
          <div className="kpi-value" style={{ color: 'var(--danger)' }}>{pct('detractor').toFixed(1)}%</div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{responses.filter(r => classify(r.score) === 'detractor').length} users</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {/* Survey Form */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '12px' }}>Give Feedback</h3>
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🎉</div>
              <div style={{ fontWeight: 700, marginBottom: '6px' }}>Thank you!</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Your feedback has been recorded.</div>
              <button className="btn btn-secondary btn-sm" style={{ marginTop: '16px' }} onClick={() => { setSubmitted(false); setScore(null); setComment('') }}>Submit Another</button>
            </div>
          ) : (
            <>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                How likely are you to recommend ConstructHub to a colleague? (0 = Not at all, 10 = Extremely)
              </p>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {Array.from({ length: 11 }, (_, i) => (
                  <button key={i} onClick={() => setScore(i)}
                    className={`btn btn-sm ${score === i ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ width: '38px', height: '38px', padding: 0, fontWeight: 700, background: score === i ? (i <= 6 ? 'var(--danger)' : i <= 8 ? 'var(--warning)' : 'var(--success)') : undefined, borderColor: score === i ? 'transparent' : undefined }}>
                    {i}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                <span>Not likely</span><span>Extremely likely</span>
              </div>
              <div className="form-group">
                <label className="form-label">What's the main reason for your score? (optional)</label>
                <textarea className="form-textarea" style={{ minHeight: '80px' }} value={comment} onChange={e => setComment(e.target.value)} placeholder="Share your thoughts…" />
              </div>
              <button className="btn btn-primary btn-sm" onClick={handleSubmit}>Submit Feedback</button>
            </>
          )}
        </div>

        {/* Distribution Chart */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '12px' }}>Score Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={distribution} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <XAxis dataKey="score" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [v, 'Responses']} />
              <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                {distribution.map(d => (
                  <Cell key={d.score} fill={d.score <= 6 ? 'var(--danger)' : d.score <= 8 ? 'var(--warning)' : 'var(--success)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {byRole.length > 0 && (
            <>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', marginTop: '16px', marginBottom: '8px' }}>NPS by Role</div>
              {byRole.map(r => (
                <div key={r.role} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '0.8125rem', textTransform: 'capitalize' }}>{r.role}</span>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.count} resp.</span>
                    <span style={{ fontWeight: 700, color: r.nps >= 50 ? 'var(--success)' : r.nps >= 0 ? 'var(--warning)' : 'var(--danger)' }}>{r.nps}</span>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Recent Comments */}
      {responses.filter(r => r.comment).length > 0 && (
        <div className="card" style={{ marginTop: '16px' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '12px' }}>Recent Comments</h3>
          {responses.filter(r => r.comment).slice(-5).reverse().map(r => (
            <div key={r.id} style={{ display: 'flex', gap: '12px', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: classify(r.score) === 'promoter' ? 'var(--success)' : classify(r.score) === 'passive' ? 'var(--warning)' : 'var(--danger)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem', flexShrink: 0 }}>{r.score}</div>
              <div>
                <div style={{ fontSize: '0.8125rem' }}>{r.comment}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', textTransform: 'capitalize' }}>{r.role?.replace('_', ' ')} • {new Date(r.date).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
