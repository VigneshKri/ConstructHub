import { Sun, Moon, Bell, Search, LogOut, Menu, RotateCcw } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { useNotification } from '../../contexts/NotificationContext'
import './Header.css'

function resetDemoData() {
  const keysToRemove = Object.keys(localStorage).filter(k =>
    k.startsWith('constructhub_') || k === 'seeded_v5' || k === 'ch_tour_done'
  )
  keysToRemove.forEach(k => localStorage.removeItem(k))
  window.location.reload()
}

export default function Header({ onMenuClick, onSearch, notifications }) {
  const { logout, user } = useAuth()
  const { toggle, isDark } = useTheme()
  const { unreadCount } = useNotification()

  return (
    <header className="topbar">
      <button className="topbar-menu-btn" onClick={onMenuClick} title="Toggle menu">
        <Menu size={20} />
      </button>

      <div className="topbar-search" onClick={onSearch} role="button" tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && onSearch()}>
        <Search size={15} />
        <span>Search anything…</span>
        <kbd>⌘K</kbd>
      </div>

      <div className="topbar-actions">
        <button className="topbar-btn" onClick={toggle} title={isDark ? 'Light mode' : 'Dark mode'}>
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button className="topbar-btn notification-btn" onClick={notifications} title="Notifications">
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </button>

        <button
          className="topbar-btn"
          onClick={resetDemoData}
          title="Reset demo data — restores all seed data to its initial state"
          style={{ opacity: 0.7 }}
        >
          <RotateCcw size={16} />
        </button>

        <button className="topbar-btn logout-btn" onClick={logout} title="Log out">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}
