import { useState, useMemo } from 'react'
import { Info } from 'lucide-react'
import './RetentionTable.css'

const COHORTS = [
  { label: 'Oct 2024', users: 47 },
  { label: 'Nov 2024', users: 63 },
  { label: 'Dec 2024', users: 58 },
  { label: 'Jan 2025', users: 82 },
  { label: 'Feb 2025', users: 97 },
  { label: 'Mar 2025', users: 114 },
]

const PERIODS = ['Week 1', 'Week 2', 'Week 4', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6']

// Max available periods per cohort (older cohorts have more data)
const MAX_PERIODS = [8, 8, 7, 6, 4, 2]

// Base retention curve — realistic decay for a B2B construction SaaS
const BASE_CURVE = [64, 50, 38, 30, 24, 20, 17, 15]

// Per-role multipliers (Product Owners stick longer)
const ROLE_MULT = {
  All: 1.0,
  'Product Owner': 1.25,
  'Site Supervisor': 1.0,
  'Contractor': 0.82,
  'Field Inspector': 0.72,
}

function genValue(cohortIdx, periodIdx, roleMult) {
  const base = BASE_CURVE[periodIdx]
  const cohortImprovement = cohortIdx * 1.8   // product improving over cohorts
  const jitter = Math.sin(cohortIdx * 7.3 + periodIdx * 3.1) * 4.5 // deterministic variance
  return Math.min(100, Math.max(4, Math.round((base + cohortImprovement + jitter) * roleMult)))
}

function heatColor(v) {
  if (v === null) return { bg: 'transparent', color: 'var(--text-muted)' }
  if (v >= 55) return { bg: '#dcfce7', color: '#15803d' }
  if (v >= 42) return { bg: '#d1fae5', color: '#059669' }
  if (v >= 32) return { bg: '#fef9c3', color: '#92400e' }
  if (v >= 22) return { bg: '#fef3c7', color: '#b45309' }
  if (v >= 14) return { bg: '#fee2e2', color: '#b91c1c' }
  return { bg: '#fecaca', color: '#991b1b' }
}

export default function RetentionTable() {
  const [role, setRole] = useState('All')

  const roleMult = ROLE_MULT[role]

  const tableData = useMemo(() =>
    COHORTS.map((c, ci) =>
      PERIODS.map((_, pi) =>
        pi < MAX_PERIODS[ci] ? genValue(ci, pi, roleMult) : null
      )
    ), [roleMult])

  const avgRow = useMemo(() =>
    PERIODS.map((_, pi) => {
      const vals = COHORTS.map((_, ci) => tableData[ci][pi]).filter(v => v !== null)
      return vals.length ? Math.round(vals.reduce((s, v) => s + v, 0) / vals.length) : null
    }), [tableData])

  const summaryStats = [
    { label: 'Week 1', idx: 0 },
    { label: 'Week 4', idx: 2 },
    { label: 'Month 3', idx: 4 },
    { label: 'Month 6', idx: 7 },
  ]

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Retention Analysis</h1>
          <p className="page-subtitle">User cohort retention by signup month</p>
        </div>
      </div>

      {/* KPI summary */}
      <div className="kpi-grid mb-4">
        {summaryStats.map(({ label, idx }) => {
          const val = avgRow[idx]
          const { color } = heatColor(val)
          return (
            <div key={label} className="card" style={{ padding: '16px 20px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>{label} Avg Retention</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: color ?? 'var(--text-primary)' }}>{val ?? '—'}%</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>across all cohorts</div>
            </div>
          )
        })}
      </div>

      {/* Role filter */}
      <div className="filter-pills mb-4">
        {Object.keys(ROLE_MULT).map(r => (
          <button key={r} className={`filter-pill ${role === r ? 'active' : ''}`} onClick={() => setRole(r)}>{r}</button>
        ))}
      </div>

      {/* Cohort table */}
      <div className="card mb-4">
        <div className="card-header">
          <span className="card-title">Cohort Retention Heatmap</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <Info size={12} /> % of cohort still active at period. — = data not yet available.
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="rt-table">
            <thead>
              <tr>
                <th className="rt-cohort-col">Cohort</th>
                <th className="rt-users-col">Users</th>
                {PERIODS.map(p => <th key={p}>{p}</th>)}
              </tr>
            </thead>
            <tbody>
              {COHORTS.map((cohort, ci) => (
                <tr key={cohort.label}>
                  <td className="rt-cohort-name">{cohort.label}</td>
                  <td className="rt-users">{cohort.users}</td>
                  {PERIODS.map((_, pi) => {
                    const val = tableData[ci][pi]
                    if (val === null) return <td key={pi} className="rt-empty">—</td>
                    const { bg, color } = heatColor(val)
                    return (
                      <td key={pi} className="rt-cell" style={{ background: bg, color }}>{val}%</td>
                    )
                  })}
                </tr>
              ))}
              <tr className="rt-avg-row">
                <td className="rt-cohort-name" style={{ fontWeight: 700 }}>Average</td>
                <td className="rt-users">—</td>
                {avgRow.map((val, pi) => {
                  if (val === null) return <td key={pi} className="rt-empty">—</td>
                  const { bg, color } = heatColor(val)
                  return (
                    <td key={pi} className="rt-cell" style={{ background: bg, color, fontWeight: 700 }}>{val}%</td>
                  )
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Predictive insights */}
      <div className="card">
        <div className="card-header"><span className="card-title">Predictive Insights</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '4px 0' }}>
          {[
            { icon: '📈', text: `Week 1 retention improved ~+${Math.round(COHORTS.length * 1.8)}pp over the last ${COHORTS.length} cohorts, suggesting onboarding improvements are compounding.` },
            { icon: '⚠️', text: 'Month 3 retention drops below 25% for most segments — implement a 90-day re-engagement sequence (email, in-app nudge, feature discovery tour).' },
            { icon: '💡', text: 'Product Owners retain at ~1.25× the rate of Contractors. Invest in features that drive daily contractor utility to close the gap.' },
            { icon: '🎯', text: 'If Week 1 retention reaches 70% through guided onboarding, model predicts ~18% uplift in Month 6 active user count at current acquisition pace.' },
            { icon: '🔍', text: 'Week 2 drop-off rate (~22% churn) points to an "activation cliff" — users who did not complete core setup in Week 1 disengage rapidly. Focus on activation completeness.' },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', padding: '12px 14px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', fontSize: '0.8125rem', lineHeight: 1.5 }}>
              <span style={{ fontSize: '1rem', flexShrink: 0 }}>{item.icon}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
