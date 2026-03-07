// Anomaly Detection Engine — rule-based threshold monitoring
// Returns array of { id, type, title, message, category, recommendation }

export function detectAnomalies({ projects = [], budgets = [], risks = [], compliance = [], assets = [], nps = [] }) {
  const alerts = []
  const now = new Date()
  const add = (id, type, title, message, category, recommendation = '') =>
    alerts.push({ id, type, title, message, category, recommendation })

  // ── Budget ────────────────────────────────────────────────────────────────
  const totalAllocated = budgets.reduce((s, b) => s + (b.allocated || 0), 0)
  const totalSpent = budgets.reduce((s, b) => s + (b.spent || 0), 0)

  budgets.forEach(b => {
    const util = b.allocated > 0 ? b.spent / b.allocated : 0
    if (b.spent > b.allocated) {
      add(`budget-over-${b.id}`, 'danger', 'Budget Overrun',
        `"${b.category}" exceeded by $${(b.spent - b.allocated).toLocaleString()}`,
        'Budget', 'Escalate to finance; review scope reduction or contingency draw-down')
    } else if (util > 0.88) {
      add(`budget-near-${b.id}`, 'warning', 'Budget Near Limit',
        `"${b.category}" is ${(util * 100).toFixed(0)}% utilized`,
        'Budget', 'Schedule immediate budget review before overspend occurs')
    }
  })

  // Burn-rate projection (assumes ~6 months elapsed)
  const burnRate = totalSpent / 6
  const remaining = totalAllocated - totalSpent
  const monthsLeft = burnRate > 0 ? remaining / burnRate : 99
  if (monthsLeft < 3 && totalAllocated > 0 && totalSpent > 0) {
    add('burn-rate', 'warning', 'High Burn Rate',
      `At current pace, budget exhausted in ~${monthsLeft.toFixed(1)} months`,
      'Budget', 'Initiate spend forecast rebase — present revised plan to stakeholders')
  }

  // ── Risks ──────────────────────────────────────────────────────────────────
  const openHighRisks = risks.filter(r => r.severity === 'high' && r.status === 'open')
  if (openHighRisks.length >= 3) {
    add('risk-cluster', 'danger', 'Risk Cluster Detected',
      `${openHighRisks.length} high-severity risks simultaneously open`,
      'Risk', 'Convene emergency risk committee — cluster signals systemic issue')
  } else {
    openHighRisks.forEach(r =>
      add(`risk-open-${r.id}`, 'warning', 'Unmitigated High Risk',
        `"${r.title}" is open with no active mitigation`,
        'Risk', r.mitigation || 'Assign owner and define mitigation timeline immediately'))
  }

  // ── Compliance ─────────────────────────────────────────────────────────────
  compliance.forEach(c => {
    if (!c.expiryDate) return
    const days = (new Date(c.expiryDate) - now) / 86400000
    if (days < 0) {
      add(`comp-exp-${c.id}`, 'danger', 'Permit Expired',
        `"${c.title}" expired ${Math.abs(Math.round(days))} days ago`,
        'Compliance', 'Cease any work covered by this permit until renewed')
    } else if (days < 14) {
      add(`comp-crit-${c.id}`, 'danger', 'Critical Permit Expiry',
        `"${c.title}" expires in ${Math.round(days)} days`,
        'Compliance', 'Expedite renewal — stoppage risk if not actioned')
    } else if (days < 30) {
      add(`comp-warn-${c.id}`, 'warning', 'Permit Expiring Soon',
        `"${c.title}" expires in ${Math.round(days)} days`,
        'Compliance', 'Initiate renewal process immediately')
    } else if (days < 60) {
      add(`comp-notice-${c.id}`, 'info', 'Permit Renewal Due',
        `"${c.title}" expires in ${Math.round(days)} days`,
        'Compliance', 'Schedule renewal to avoid last-minute delays')
    }
  })

  // ── Projects ───────────────────────────────────────────────────────────────
  const onHoldProjects = projects.filter(p => p.status === 'on_hold')
  if (onHoldProjects.length > 0) {
    add('projects-on-hold', 'warning',
      `${onHoldProjects.length} Project${onHoldProjects.length > 1 ? 's' : ''} On Hold`,
      onHoldProjects.map(p => p.name).join(', '),
      'Projects', 'Review blockers — on-hold status risks scope drift and cost escalation')
  }

  projects.forEach(p => {
    if (!p.endDate || p.status === 'completed') return
    const daysLeft = (new Date(p.endDate) - now) / 86400000
    if (daysLeft < 0) {
      add(`proj-overdue-${p.id}`, 'danger', 'Project Overdue',
        `"${p.name}" passed its end date by ${Math.abs(Math.round(daysLeft))} days`,
        'Projects', 'Notify stakeholders; update schedule and assess remaining scope')
    }
  })

  // ── Assets ─────────────────────────────────────────────────────────────────
  const maintenancePct = assets.length > 0
    ? assets.filter(a => a.status === 'maintenance').length / assets.length : 0
  if (maintenancePct > 0.25 && assets.length > 2) {
    add('assets-high-maint', 'warning', 'High Asset Downtime',
      `${(maintenancePct * 100).toFixed(0)}% of fleet in maintenance`,
      'Assets', 'Source rental equipment to cover critical operational gaps')
  }

  assets.filter(a => a.nextMaintenance && a.status === 'in_use').forEach(a => {
    const days = (new Date(a.nextMaintenance) - now) / 86400000
    if (days < 0) {
      add(`asset-maint-${a.id}`, 'warning', 'Overdue Maintenance',
        `"${a.name}" is past its scheduled maintenance date`,
        'Assets', 'Schedule immediate service — operating overdue increases breakdown risk')
    }
  })

  // ── NPS ────────────────────────────────────────────────────────────────────
  if (nps.length >= 5) {
    const avg = nps.reduce((s, n) => s + n.score, 0) / nps.length
    const detractorRate = nps.filter(n => n.score <= 6).length / nps.length
    if (avg < 5) {
      add('nps-critical', 'danger', 'Critical NPS Score',
        `Average NPS is ${avg.toFixed(1)} — satisfaction critically low`,
        'Product', 'Conduct urgent user interviews to identify root causes')
    } else if (detractorRate > 0.35) {
      add('nps-detractors', 'warning', 'High Detractor Rate',
        `${(detractorRate * 100).toFixed(0)}% of respondents are detractors (score ≤ 6)`,
        'Product', 'Launch detractor outreach within 24 hours')
    }
  }

  return alerts
}
