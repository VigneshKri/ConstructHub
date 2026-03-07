import { useMemo } from 'react'
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useData } from '../../contexts/DataContext'

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6']

export default function ProductMetrics() {
  const { getAll } = useData()
  const nps = getAll('nps')
  const features = getAll('features')

  // Stable month-over-month DAU/WAU data
  const dauData = [
    { month: 'Oct', dau: 128, wau: 380, mau: 1200 },
    { month: 'Nov', dau: 157, wau: 475, mau: 1410 },
    { month: 'Dec', dau: 183, wau: 570, mau: 1620 },
    { month: 'Jan', dau: 214, wau: 665, mau: 1830 },
    { month: 'Feb', dau: 251, wau: 760, mau: 2040 },
    { month: 'Mar', dau: 312, wau: 855, mau: 2250 },
  ]

  // Feature adoption
  const featureAdoption = [
    { name: 'Budget Tracker', users: 89, pct: 89 },
    { name: 'Project Hub', users: 74, pct: 74 },
    { name: 'Risk Register', users: 61, pct: 61 },
    { name: 'AI Analytics', users: 38, pct: 38 },
    { name: 'Compliance', users: 55, pct: 55 },
    { name: 'Assets', users: 82, pct: 82 },
  ]

  // NPS by role
  const roleBreakdown = useMemo(() => {
    const roles = [...new Set(nps.map(n => n.role))]
    return roles.map(role => {
      const scores = nps.filter(n => n.role === role).map(n => n.score)
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length
      return { role: role.replace('_', ' '), avg: avg.toFixed(1), count: scores.length }
    })
  }, [nps])

  // Retention cohort (simulated)
  const retentionData = [
    { week: 'Week 1', retained: 100 },
    { week: 'Week 2', retained: 78 },
    { week: 'Week 3', retained: 65 },
    { week: 'Week 4', retained: 58 },
    { week: 'Week 6', retained: 52 },
    { week: 'Week 8', retained: 47 },
  ]

  // Feature status distribution
  const featureStatus = ['backlog','planned','in_progress','completed'].map(s => ({
    name: s.replace('_', ' '), value: features.filter(f => f.status === s).length
  }))

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics & Metrics</h1>
          <p className="page-subtitle">DAU/WAU trends, feature adoption, and retention cohorts</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Monthly Active Users</div>
          <div className="kpi-value">2,840</div>
          <div className="kpi-delta up">↑ 17.5% MoM</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Daily Active Users</div>
          <div className="kpi-value">312</div>
          <div className="kpi-delta up">↑ 8.3% WoW</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Session Duration</div>
          <div className="kpi-value">14.2m</div>
          <div className="kpi-delta up">↑ 2.1m</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">8-Week Retention</div>
          <div className="kpi-value">47%</div>
          <div className="kpi-delta up">↑ 5pp vs baseline</div>
        </div>
      </div>

      <div className="grid-2 mb-4">
        <div className="card">
          <div className="card-header"><span className="card-title">DAU / WAU Trend</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={dauData}>
              <defs>
                <linearGradient id="dauGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.8125rem' }} />
              <Area type="monotone" dataKey="dau" stroke="#3b82f6" strokeWidth={2} fill="url(#dauGrad)" name="DAU" />
              <Line type="monotone" dataKey="wau" stroke="#22c55e" strokeWidth={2} dot={false} name="WAU" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Retention Curve</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={retentionData}>
              <defs>
                <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="week" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted)' }} domain={[0, 100]} unit="%" />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.8125rem' }} />
              <Area type="monotone" dataKey="retained" stroke="#8b5cf6" strokeWidth={2} fill="url(#retGrad)" name="Retained %" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><span className="card-title">Feature Adoption</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={featureAdoption} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} unit="%" />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} width={100} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.8125rem' }} />
              <Bar dataKey="pct" name="Adoption %" radius={[0, 4, 4, 0]}>
                {featureAdoption.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Average Score by Role</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={roleBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="role" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.8125rem' }} formatter={(v) => [parseFloat(v).toFixed(1), 'Avg Score']} />
              <Bar dataKey="avg" fill="#3b82f6" name="Avg Score" radius={[4, 4, 0, 0]}>
                {roleBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
