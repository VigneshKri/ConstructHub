import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { detectAnomalies } from '../services/anomalyService'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const futureDate = (days) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

const pastDate = (days) => futureDate(-days)

// ─── Budget ───────────────────────────────────────────────────────────────────

describe('detectAnomalies — budget', () => {
  it('returns no alerts for healthy budget', () => {
    const budgets = [{ id: '1', category: 'Labor', allocated: 100000, spent: 50000 }]
    const result = detectAnomalies({ budgets })
    const budgetAlerts = result.filter(a => a.category === 'Budget')
    expect(budgetAlerts).toHaveLength(0)
  })

  it('flags danger when spend exceeds allocation', () => {
    const budgets = [{ id: '1', category: 'Materials', allocated: 50000, spent: 55000 }]
    const result = detectAnomalies({ budgets })
    const overrun = result.find(a => a.id === 'budget-over-1')
    expect(overrun).toBeDefined()
    expect(overrun.type).toBe('danger')
    expect(overrun.message).toContain('exceeded')
  })

  it('flags warning when utilisation exceeds 88%', () => {
    const budgets = [{ id: '1', category: 'Equipment', allocated: 100000, spent: 90000 }]
    const result = detectAnomalies({ budgets })
    const warn = result.find(a => a.id === 'budget-near-1')
    expect(warn).toBeDefined()
    expect(warn.type).toBe('warning')
  })

  it('does not flag near-limit when utilisation is exactly 88%', () => {
    const budgets = [{ id: '1', category: 'Equipment', allocated: 100000, spent: 88000 }]
    const result = detectAnomalies({ budgets })
    expect(result.find(a => a.id === 'budget-near-1')).toBeUndefined()
  })

  it('returns empty array for empty budgets', () => {
    const result = detectAnomalies({ budgets: [] })
    expect(result.filter(a => a.category === 'Budget')).toHaveLength(0)
  })
})

// ─── Risks ────────────────────────────────────────────────────────────────────

describe('detectAnomalies — risks', () => {
  it('flags risk-cluster when 3+ high-severity open risks exist', () => {
    const risks = [
      { id: '1', severity: 'high', status: 'open', title: 'Risk A' },
      { id: '2', severity: 'high', status: 'open', title: 'Risk B' },
      { id: '3', severity: 'high', status: 'open', title: 'Risk C' },
    ]
    const result = detectAnomalies({ risks })
    expect(result.find(a => a.id === 'risk-cluster')).toBeDefined()
  })

  it('does not flag cluster for only 2 high open risks', () => {
    const risks = [
      { id: '1', severity: 'high', status: 'open', title: 'Risk A' },
      { id: '2', severity: 'high', status: 'open', title: 'Risk B' },
    ]
    const result = detectAnomalies({ risks })
    expect(result.find(a => a.id === 'risk-cluster')).toBeUndefined()
  })

  it('flags individual unmitigated high risk (< 3 total)', () => {
    const risks = [{ id: '1', severity: 'high', status: 'open', title: 'Geotechnical failure' }]
    const result = detectAnomalies({ risks })
    expect(result.find(a => a.id === 'risk-open-1')).toBeDefined()
  })

  it('ignores resolved high risks', () => {
    const risks = [
      { id: '1', severity: 'high', status: 'resolved', title: 'Risk A' },
      { id: '2', severity: 'high', status: 'resolved', title: 'Risk B' },
      { id: '3', severity: 'high', status: 'resolved', title: 'Risk C' },
    ]
    const result = detectAnomalies({ risks })
    expect(result.find(a => a.id === 'risk-cluster')).toBeUndefined()
  })
})

// ─── Compliance ───────────────────────────────────────────────────────────────

describe('detectAnomalies — compliance', () => {
  it('flags danger for already-expired permit', () => {
    const compliance = [{ id: '1', title: 'Site Permit A', expiryDate: pastDate(5) }]
    const result = detectAnomalies({ compliance })
    expect(result.find(a => a.id === 'comp-exp-1')).toBeDefined()
    expect(result.find(a => a.id === 'comp-exp-1').type).toBe('danger')
  })

  it('flags danger for permit expiring within 14 days', () => {
    const compliance = [{ id: '1', title: 'Site Permit B', expiryDate: futureDate(7) }]
    const result = detectAnomalies({ compliance })
    expect(result.find(a => a.id === 'comp-crit-1')).toBeDefined()
  })

  it('flags warning for permit expiring within 30 days', () => {
    const compliance = [{ id: '1', title: 'Site Permit C', expiryDate: futureDate(25) }]
    const result = detectAnomalies({ compliance })
    expect(result.find(a => a.id === 'comp-warn-1')).toBeDefined()
    expect(result.find(a => a.id === 'comp-warn-1').type).toBe('warning')
  })

  it('flags info for permit expiring within 60 days', () => {
    const compliance = [{ id: '1', title: 'Site Permit D', expiryDate: futureDate(45) }]
    const result = detectAnomalies({ compliance })
    expect(result.find(a => a.id === 'comp-notice-1')).toBeDefined()
    expect(result.find(a => a.id === 'comp-notice-1').type).toBe('info')
  })

  it('ignores compliance items with no expiryDate', () => {
    const compliance = [{ id: '1', title: 'Open-ended License', expiryDate: null }]
    const result = detectAnomalies({ compliance })
    expect(result.filter(a => a.id.startsWith('comp-'))).toHaveLength(0)
  })
})

// ─── Assets ───────────────────────────────────────────────────────────────────

describe('detectAnomalies — assets', () => {
  it('flags maintenance overdue for in-use asset past nextMaintenance date', () => {
    const assets = [{ id: '1', name: 'Excavator A', status: 'in_use', nextMaintenance: pastDate(3) }]
    const result = detectAnomalies({ assets })
    expect(result.find(a => a.id === 'asset-maint-1')).toBeDefined()
  })

  it('does not flag maintenance for asset not in use', () => {
    const assets = [{ id: '1', name: 'Excavator B', status: 'maintenance', nextMaintenance: pastDate(3) }]
    const result = detectAnomalies({ assets })
    expect(result.find(a => a.id === 'asset-maint-1')).toBeUndefined()
  })

  it('flags high downtime when >25% of fleet is in maintenance', () => {
    const assets = [
      { id: '1', name: 'A', status: 'maintenance', nextMaintenance: futureDate(5) },
      { id: '2', name: 'B', status: 'maintenance', nextMaintenance: futureDate(5) },
      { id: '3', name: 'C', status: 'in_use', nextMaintenance: futureDate(5) },
    ]
    const result = detectAnomalies({ assets })
    expect(result.find(a => a.id === 'assets-high-maint')).toBeDefined()
  })
})

// ─── NPS ──────────────────────────────────────────────────────────────────────

describe('detectAnomalies — NPS', () => {
  it('does not fire NPS alerts when fewer than 5 responses', () => {
    const nps = [
      { score: 2 }, { score: 3 }, { score: 1 },
    ]
    const result = detectAnomalies({ nps })
    expect(result.find(a => a.id === 'nps-critical')).toBeUndefined()
  })

  it('flags critical NPS when average < 5', () => {
    const nps = [1, 2, 3, 2, 1, 4, 3].map(score => ({ score }))
    const result = detectAnomalies({ nps })
    expect(result.find(a => a.id === 'nps-critical')).toBeDefined()
    expect(result.find(a => a.id === 'nps-critical').type).toBe('danger')
  })

  it('flags high detractor rate when >35% score ≤ 6', () => {
    const nps = [2, 3, 4, 8, 9, 10, 8, 9, 9, 8].map(score => ({ score }))
    // 3 out of 10 = 30% — should NOT fire
    const result = detectAnomalies({ nps })
    expect(result.find(a => a.id === 'nps-detractors')).toBeUndefined()
  })

  it('fires detractor alert when >35% score ≤ 6', () => {
    const nps = [2, 3, 4, 5, 8, 9, 10, 8, 9, 1].map(score => ({ score }))
    // 5 out of 10 = 50% — should fire
    const result = detectAnomalies({ nps })
    expect(result.find(a => a.id === 'nps-detractors')).toBeDefined()
  })
})

// ─── Edge cases ───────────────────────────────────────────────────────────────

describe('detectAnomalies — edge cases', () => {
  it('returns empty array when called with no arguments', () => {
    expect(detectAnomalies({})).toEqual([])
  })

  it('each alert has required fields: id, type, title, message, category', () => {
    const budgets = [{ id: '1', category: 'Labor', allocated: 100000, spent: 110000 }]
    const alerts = detectAnomalies({ budgets })
    alerts.forEach(a => {
      expect(a).toHaveProperty('id')
      expect(a).toHaveProperty('type')
      expect(a).toHaveProperty('title')
      expect(a).toHaveProperty('message')
      expect(a).toHaveProperty('category')
    })
  })

  it('alert type is one of: info | warning | danger', () => {
    const data = {
      budgets: [{ id: '1', category: 'Labor', allocated: 50000, spent: 55000 }],
      compliance: [{ id: '1', title: 'Permit', expiryDate: futureDate(45) }],
    }
    const alerts = detectAnomalies(data)
    alerts.forEach(a => {
      expect(['info', 'warning', 'danger']).toContain(a.type)
    })
  })
})
