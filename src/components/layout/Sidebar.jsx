import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, DollarSign, Package, FolderOpen, AlertTriangle, ShieldCheck,
  BrainCircuit, BarChart3, Map, Target, Lightbulb, MessageSquare, BookOpen,
  ChevronLeft, ChevronRight, Building2, X, CalendarDays, Users2, TrendingUp, FileText
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { ROLE_LABELS, ROLE_COLORS } from '../../utils/permissions'
import './Sidebar.css'

const NAV_ITEMS = [
  { group: 'Operations', items: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', permission: 'view_dashboard' },
    { to: '/budget', icon: DollarSign, label: 'Budget Tracker', permission: 'manage_budgets' },
    { to: '/assets', icon: Package, label: 'Assets', permission: 'manage_assets' },
    { to: '/projects', icon: FolderOpen, label: 'Projects', permission: 'manage_projects' },
    { to: '/risks', icon: AlertTriangle, label: 'Risk Register', permission: 'manage_risks' },
    { to: '/compliance', icon: ShieldCheck, label: 'Compliance', permission: 'manage_compliance' },
  ]},
  { group: 'Intelligence', items: [
    { to: '/analytics', icon: BrainCircuit, label: 'AI Analytics', permission: 'ai_analytics' },
    { to: '/metrics', icon: BarChart3, label: 'Metrics', permission: 'view_metrics' },
    { to: '/gantt', icon: CalendarDays, label: 'Gantt Chart', permission: 'view_gantt' },
    { to: '/retention', icon: TrendingUp, label: 'Retention', permission: 'view_retention' },
  ]},
  { group: 'Product', items: [
    { to: '/roadmap', icon: Map, label: 'Roadmap', permission: 'view_roadmap' },
    { to: '/goals', icon: Target, label: 'Goal Tracking', permission: 'manage_goals' },
    { to: '/features', icon: Lightbulb, label: 'Feature Board', permission: 'manage_features' },
    { to: '/survey', icon: MessageSquare, label: 'NPS Survey', permission: 'view_survey' },
    { to: '/changelog', icon: BookOpen, label: 'Release Notes', permission: 'view_changelog' },
    { to: '/stakeholders', icon: Users2, label: 'Stakeholders', permission: 'view_stakeholders' },
    { to: '/prd', icon: FileText, label: 'PRD Generator', permission: 'generate_prd' },
  ]},
]

export default function Sidebar({ collapsed, onCollapse, mobileOpen, onMobileClose }) {
  const { user, hasPermission } = useAuth()

  const roleColor = ROLE_COLORS[user?.role] || 'blue'

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && <div className="sidebar-overlay" onClick={onMobileClose} />}

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <Building2 size={22} className="logo-icon" />
          {!collapsed && <span className="logo-text">ConstructHub</span>}
          <button className="sidebar-collapse-btn" onClick={onCollapse} title={collapsed ? 'Expand' : 'Collapse'}>
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          <button className="sidebar-mobile-close" onClick={onMobileClose}>
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(group => {
            const visibleItems = group.items.filter(item => hasPermission(item.permission))
            if (!visibleItems.length) return null
            return (
              <div key={group.group} className="nav-group">
                {!collapsed && <span className="nav-group-label">{group.group}</span>}
                {visibleItems.map(item => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    title={collapsed ? item.label : undefined}
                    onClick={onMobileClose}
                  >
                    <item.icon size={18} />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>

        {/* User pill */}
        {user && (
          <div className={`sidebar-user ${collapsed ? 'collapsed' : ''}`}>
            <div className={`user-avatar role-${roleColor}`}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="user-info">
                <div className="user-name">{user.name}</div>
                <div className="user-role">{ROLE_LABELS[user.role]}</div>
              </div>
            )}
          </div>
        )}
      </aside>
    </>
  )
}
