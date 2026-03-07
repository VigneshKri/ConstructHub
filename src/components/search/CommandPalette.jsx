import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, LayoutDashboard, DollarSign, Package, FolderKanban, AlertTriangle, ClipboardCheck, BrainCircuit, BarChart2, Map, Target, Lightbulb, MessageSquare, Tag, X, ArrowRight } from 'lucide-react'
import { useData } from '../../contexts/DataContext'

const PAGES = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, group: 'Pages' },
  { label: 'Budget Tracker', path: '/budget', icon: DollarSign, group: 'Pages' },
  { label: 'Asset Management', path: '/assets', icon: Package, group: 'Pages' },
  { label: 'Project Hub', path: '/projects', icon: FolderKanban, group: 'Pages' },
  { label: 'Risk Register', path: '/risks', icon: AlertTriangle, group: 'Pages' },
  { label: 'Compliance', path: '/compliance', icon: ClipboardCheck, group: 'Pages' },
  { label: 'AI Analytics', path: '/analytics', icon: BrainCircuit, group: 'Pages' },
  { label: 'Product Metrics', path: '/metrics', icon: BarChart2, group: 'Pages' },
  { label: 'Product Roadmap', path: '/roadmap', icon: Map, group: 'Pages' },
  { label: 'Goal Tracking', path: '/goals', icon: Target, group: 'Pages' },
  { label: 'Feature Requests', path: '/features', icon: Lightbulb, group: 'Pages' },
  { label: 'NPS Survey', path: '/survey', icon: MessageSquare, group: 'Pages' },
  { label: 'Release Notes', path: '/changelog', icon: Tag, group: 'Pages' },
]

export default function CommandPalette({ onClose }) {
  const navigate = useNavigate()
  const { getAll } = useData()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  // Build searchable items including data
  const dataItems = useCallback(() => {
    if (!query || query.length < 2) return []
    const q = query.toLowerCase()
    const results = []
    getAll('projects').filter(p => p.name?.toLowerCase().includes(q)).slice(0, 3).forEach(p =>
      results.push({ label: p.name, sublabel: `Project • ${p.status}`, path: '/projects', icon: FolderKanban, group: 'Projects' }))
    getAll('assets').filter(a => a.name?.toLowerCase().includes(q)).slice(0, 3).forEach(a =>
      results.push({ label: a.name, sublabel: `Asset • ${a.type}`, path: '/assets', icon: Package, group: 'Assets' }))
    getAll('risks').filter(r => r.title?.toLowerCase().includes(q)).slice(0, 3).forEach(r =>
      results.push({ label: r.title, sublabel: `Risk • ${r.severity}`, path: '/risks', icon: AlertTriangle, group: 'Risks' }))
    return results
  }, [query, getAll])

  const filtered = [
    ...(query ? PAGES.filter(p => p.label.toLowerCase().includes(query.toLowerCase())) : PAGES),
    ...dataItems()
  ]

  const handleSelect = (item) => {
    navigate(item.path)
    onClose()
  }

  useEffect(() => { setSelected(0) }, [query])

  const handleKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, filtered.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)) }
    if (e.key === 'Enter' && filtered[selected]) handleSelect(filtered[selected])
    if (e.key === 'Escape') onClose()
  }

  // group items
  const groups = {}
  filtered.forEach(item => {
    if (!groups[item.group]) groups[item.group] = []
    groups[item.group].push(item)
  })
  let idx = 0
  const groupedWithIdx = Object.entries(groups).map(([group, items]) => ({
    group, items: items.map(item => ({ ...item, idx: idx++ }))
  }))

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '80px' }}
      onClick={onClose}>
      <div style={{ width: '560px', maxWidth: '90vw', background: 'var(--bg-card)', borderRadius: '12px', boxShadow: '0 24px 64px rgba(0,0,0,0.4)', border: '1px solid var(--border)', overflow: 'hidden', animation: 'paletteIn 0.15s ease' }}
        onClick={e => e.stopPropagation()}>
        {/* Input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <Search size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)} onKeyDown={handleKey}
            placeholder="Search pages, projects, assets, risks…"
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: '1rem', color: 'var(--text-primary)' }} />
          {query && <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setQuery('')}><X size={14} /></button>}
          <kbd style={{ padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border)', fontSize: '0.7rem', color: 'var(--text-muted)', background: 'var(--bg-secondary)' }}>Esc</kbd>
        </div>

        {/* Results */}
        <div ref={listRef} style={{ maxHeight: '420px', overflowY: 'auto', padding: '8px 0' }}>
          {filtered.length === 0 && (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No results for "{query}"</div>
          )}
          {groupedWithIdx.map(({ group, items }) => (
            <div key={group}>
              <div style={{ padding: '8px 16px 4px', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>{group}</div>
              {items.map(item => {
                const Icon = item.icon
                return (
                  <div key={item.path + item.label} onClick={() => handleSelect(item)}
                    style={{ padding: '10px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', background: selected === item.idx ? 'var(--accent-soft)' : 'transparent', borderRadius: '6px', margin: '0 4px', transition: 'background 0.1s' }}
                    onMouseEnter={() => setSelected(item.idx)}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon size={16} style={{ color: 'var(--accent)' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: selected === item.idx ? 600 : 400 }}>{item.label}</div>
                      {item.sublabel && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.sublabel}</div>}
                    </div>
                    {selected === item.idx && <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />}
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding: '8px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: '12px', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          <span>↑↓ Navigate</span><span>↵ Select</span><span>Esc Close</span>
        </div>
      </div>
      <style>{`@keyframes paletteIn { from { opacity: 0; transform: scale(0.97) translateY(-8px) } to { opacity: 1; transform: scale(1) translateY(0) } }`}</style>
    </div>
  )
}
