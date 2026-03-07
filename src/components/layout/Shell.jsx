import { useState, useCallback, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import ToastContainer from '../shared/ToastContainer'
import NotificationDrawer from '../notifications/NotificationDrawer'
import CommandPalette from '../search/CommandPalette'
import OnboardingTour from '../onboarding/OnboardingTour'
import Modal from '../shared/Modal'
import { useData } from '../../contexts/DataContext'
import { useNotification } from '../../contexts/NotificationContext'
import { detectAnomalies } from '../../services/anomalyService'
import './Shell.css'

export default function Shell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [showTour, setShowTour] = useState(() => !localStorage.getItem('ch_tour_done'))
  const { getAll, version } = useData()
  const { addAlert } = useNotification()

  // Auto-generate alerts from data — re-runs whenever data changes
  useEffect(() => {
    const anomalies = detectAnomalies({
      projects: getAll('projects'),
      budgets: getAll('budgets'),
      risks: getAll('risks'),
      compliance: getAll('compliance'),
      assets: getAll('assets'),
      nps: getAll('nps'),
    })
    anomalies.forEach(a => addAlert({ id: a.id, type: a.type, title: a.title, message: a.message, category: a.category }))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version])

  // Keyboard shortcut Ctrl+K / Cmd+K and ? help
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen(v => !v)
      }
      if (e.key === '?') {
        const tag = document.activeElement?.tagName?.toLowerCase()
        if (['input', 'textarea', 'select'].includes(tag) || document.activeElement?.isContentEditable) return
        e.preventDefault()
        setHelpOpen(v => !v)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <div className="shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        onCollapse={() => setSidebarCollapsed(v => !v)}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />
      <div className="shell-main">
        <Header
          onMenuClick={() => setMobileMenuOpen(v => !v)}
          onSearch={() => setCmdOpen(true)}
          notifications={() => setNotifOpen(v => !v)}
        />
        <main className="shell-content">
          <Outlet />
        </main>
      </div>

      {notifOpen && <NotificationDrawer onClose={() => setNotifOpen(false)} />}
      {cmdOpen && <CommandPalette onClose={() => setCmdOpen(false)} />}
      {helpOpen && (
        <Modal title="Keyboard Shortcuts" onClose={() => setHelpOpen(false)}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <tbody>
              {[
                ['N', 'Create new item (any module page)'],
                ['⌘K / Ctrl+K', 'Open command palette'],
                ['?', 'Show this shortcuts reference'],
              ].map(([key, desc]) => (
                <tr key={key} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 8px', fontFamily: 'monospace', fontWeight: 600, whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>
                    <kbd style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 7px' }}>{key}</kbd>
                  </td>
                  <td style={{ padding: '10px 8px', color: 'var(--text-secondary)' }}>{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}
      {showTour && (
        <OnboardingTour onFinish={() => {
          localStorage.setItem('ch_tour_done', '1')
          setShowTour(false)
        }} />
      )}
      <ToastContainer />
    </div>
  )
}
