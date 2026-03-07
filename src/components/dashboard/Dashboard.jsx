import { useMemo } from 'react'
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { DollarSign, FolderOpen, AlertTriangle, ShieldCheck, Package, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { ROLE_LABELS } from '../../utils/permissions'
import ActivityFeed from '../activity/ActivityFeed'
import './Dashboard.css'

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export default function Dashboard() {
  const { getAll } = useData()
  const { user } = useAuth()

  const projects = getAll('projects')
  const budgets = getAll('budgets')
  const assets = getAll('assets')
  const risks = getAll('risks')
  const compliance = getAll('compliance')

  const stats = useMemo(() => {
    const totalBudget = budgets.reduce((s, b) => s + (b.allocated || 0), 0)
    const totalSpent = budgets.reduce((s, b) => s + (b.spent || 0), 0)
    const budgetUtil = totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0
    const overBudget = budgets.filter(b => b.status === 'over_budget').length
    const activeProjects = projects.filter(p => p.status === 'in_progress').length
    const openRisks = risks.filter(r => r.status === 'open').length
    const highRisks = risks.filter(r => r.severity === 'high').length
    const activeAssets = assets.filter(a => a.status === 'in_use').length
    const expiringCompliance = compliance.filter(c => {
      if (!c.expiryDate) return false
      const diff = (new Date(c.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)
      return diff < 60 && diff > 0
    }).length
    return { totalBudget, totalSpent, budgetUtil, overBudget, activeProjects, openRisks, highRisks, activeAssets, expiringCompliance }
  }, [budgets, projects, risks, assets, compliance])

  const budgetByCategory = budgets.map(b => ({
    name: b.category,
    allocated: b.allocated,
    spent: b.spent,
  }))

  const projectStatusData = [
    { name: 'In Progress', value: projects.filter(p => p.status === 'in_progress').length },
    { name: 'Planning', value: projects.filter(p => p.status === 'planning').length },
    { name: 'Completed', value: projects.filter(p => p.status === 'completed').length },
    { name: 'On Hold', value: projects.filter(p => p.status === 'on_hold').length },
  ].filter(d => d.value > 0)

  const riskMatrix = [
    { name: 'High', value: risks.filter(r => r.severity === 'high').length, color: '#ef4444' },
    { name: 'Medium', value: risks.filter(r => r.severity === 'medium').length, color: '#f59e0b' },
    { name: 'Low', value: risks.filter(r => r.severity === 'low').length, color: '#22c55e' },
  ]

  const spendTrend = [
    { month: 'Oct', budget: 480000, spent: 312000 },
    { month: 'Nov', budget: 680000, spent: 541000 },
    { month: 'Dec', budget: 720000, spent: 698000 },
    { month: 'Jan', budget: 850000, spent: 780000 },
    { month: 'Feb', budget: 920000, spent: 847000 },
    { month: 'Mar', budget: 950000, spent: 912000 },
  ]

  return (
    <div className="page dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name} · {ROLE_LABELS[user?.role]}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <KPICard icon={<DollarSign size={20} />} label="Total Budget" value={`$${(stats.totalBudget/1000000).toFixed(2)}M`} sub={`${stats.budgetUtil}% utilized`} color="blue" delta={stats.overBudget > 0 ? 'down' : 'up'} deltaText={stats.overBudget > 0 ? `${stats.overBudget} over budget` : 'Within limits'} />
        <KPICard icon={<FolderOpen size={20} />} label="Active Projects" value={stats.activeProjects} sub={`of ${projects.length} total`} color="green" delta="up" deltaText={`${projects.filter(p => p.status === 'completed').length} completed`} />
        <KPICard icon={<AlertTriangle size={20} />} label="Open Risks" value={stats.openRisks} sub={`${stats.highRisks} high severity`} color={stats.highRisks > 0 ? 'red' : 'yellow'} delta={stats.highRisks > 0 ? 'down' : 'neutral'} deltaText={stats.highRisks > 2 ? 'Needs attention' : 'Manageable'} />
        <KPICard icon={<ShieldCheck size={20} />} label="Compliance Items" value={compliance.length} sub={`${stats.expiringCompliance} expiring soon`} color={stats.expiringCompliance > 0 ? 'yellow' : 'green'} delta={stats.expiringCompliance > 0 ? 'down' : 'up'} deltaText={stats.expiringCompliance > 0 ? 'Review required' : 'All current'} />
        <KPICard icon={<Package size={20} />} label="Active Assets" value={stats.activeAssets} sub={`${assets.filter(a => a.status === 'maintenance').length} in maintenance`} color="purple" delta="neutral" deltaText={`${assets.length} total tracked`} />
      </div>

      {/* Charts row 1 */}
      <div className="grid-2 mb-4">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Spend vs Budget Trend</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={spendTrend}>
              <defs>
                <linearGradient id="budgetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="spentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted)' }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => `$${v.toLocaleString()}`} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.8125rem' }} />
              <Area type="monotone" dataKey="budget" stroke="#3b82f6" strokeWidth={2} fill="url(#budgetGrad)" name="Budget" />
              <Area type="monotone" dataKey="spent" stroke="#22c55e" strokeWidth={2} fill="url(#spentGrad)" name="Spent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Budget by Category</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={budgetByCategory} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} width={100} />
              <Tooltip formatter={(v) => `$${v.toLocaleString()}`} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.8125rem' }} />
              <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
              <Bar dataKey="allocated" fill="#bfdbfe" name="Allocated" radius={[0,3,3,0]} />
              <Bar dataKey="spent" fill="#3b82f6" name="Spent" radius={[0,3,3,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid-3">
        <div className="card">
          <div className="card-header"><span className="card-title">Project Status</span></div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={projectStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {projectStatusData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.8125rem' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pie-legend">
            {projectStatusData.map((d, i) => (
              <div key={d.name} className="pie-legend-item">
                <span className="pie-dot" style={{ background: COLORS[i] }} />
                <span>{d.name}</span>
                <span className="pie-count">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Risk Distribution</span></div>
          <div className="risk-bars">
            {riskMatrix.map(r => (
              <div key={r.name} className="risk-bar-item">
                <div className="risk-bar-header">
                  <span className="risk-bar-label">{r.name}</span>
                  <span className="risk-bar-count">{r.value}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${risks.length ? (r.value / risks.length) * 100 : 0}%`, background: r.color }} />
                </div>
              </div>
            ))}
          </div>
          <div className="divider" />
          <div className="risk-status-grid">
            {['open','in_progress','monitoring','resolved'].map(s => (
              <div key={s} className="risk-status-item">
                <div className="risk-status-count">{risks.filter(r => r.status === s).length}</div>
                <div className="risk-status-label">{s.replace('_', ' ')}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Active Projects</span></div>
          <div className="project-list">
            {projects.filter(p => p.status === 'in_progress').slice(0, 4).map(p => (
              <div key={p.id} className="project-item">
                <div className="project-item-header">
                  <span className="project-item-name">{p.name}</span>
                  <span className="project-item-pct">{p.progress}%</span>
                </div>
                <div className="progress-bar" style={{ marginTop: '6px' }}>
                  <div className="progress-fill" style={{ width: `${p.progress}%`, background: p.progress > 80 ? '#22c55e' : p.progress > 40 ? '#3b82f6' : '#f59e0b' }} />
                </div>
                <div className="project-item-sub">{p.location} · {p.manager}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="mt-4">
        <ActivityFeed maxItems={8} />
      </div>
    </div>
  )
}

function KPICard({ icon, label, value, sub, color, delta, deltaText }) {
  const colorMap = { blue: 'var(--accent)', green: 'var(--success)', red: 'var(--danger)', yellow: 'var(--warning)', purple: 'var(--purple)' }
  const bgMap = { blue: 'var(--accent-light)', green: 'var(--success-light)', red: 'var(--danger-light)', yellow: 'var(--warning-light)', purple: 'var(--purple-light)' }
  return (
    <div className="kpi-card">
      <div className="kpi-icon-row">
        <div className="kpi-icon" style={{ background: bgMap[color] || bgMap.blue, color: colorMap[color] || colorMap.blue }}>{icon}</div>
        {delta && delta !== 'neutral' && (
          delta === 'up' ? <TrendingUp size={14} color="var(--success)" /> : <TrendingDown size={14} color="var(--danger)" />
        )}
        {delta === 'neutral' && <Minus size={14} color="var(--text-muted)" />}
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-label">{label}</div>
      <div className="kpi-meta">
        <span className="text-xs text-muted">{sub}</span>
        {deltaText && <span className={`text-xs kpi-delta ${delta === 'up' ? 'up' : delta === 'down' ? 'down' : ''}`}>{deltaText}</span>}
      </div>
    </div>
  )
}
