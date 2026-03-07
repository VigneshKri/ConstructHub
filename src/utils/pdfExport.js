import jsPDF from 'jspdf'

const BLUE = [59, 130, 246]

function addPageHeader(doc, moduleTitle, subtitle = '') {
  const w = doc.internal.pageSize.getWidth()
  doc.setFillColor(...BLUE)
  doc.rect(0, 0, w, 30, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('ConstructHub', 14, 12)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(moduleTitle, 14, 22)
  doc.setFontSize(8)
  doc.text(new Date().toLocaleDateString('en-US', { dateStyle: 'long' }), w - 14, 22, { align: 'right' })
  doc.setTextColor(0, 0, 0)
  let y = 40
  if (subtitle) {
    doc.setFontSize(9)
    doc.setTextColor(80, 80, 80)
    doc.text(subtitle, 14, y)
    y += 8
    doc.setTextColor(0, 0, 0)
  }
  return y
}

function drawTable(doc, y, columns, rows) {
  const w = doc.internal.pageSize.getWidth()
  const tableW = w - 28
  const totalWeight = columns.reduce((s, c) => s + (c.w || 1), 0)
  const colWidths = columns.map(c => (tableW * (c.w || 1)) / totalWeight)

  // Header
  doc.setFillColor(...BLUE)
  doc.rect(14, y - 5, tableW, 8, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  let x = 16
  columns.forEach((col, i) => {
    doc.text(col.label, x, y, { maxWidth: colWidths[i] - 3 })
    x += colWidths[i]
  })
  y += 6

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(0, 0, 0)
  rows.forEach((row, ri) => {
    if (y > 278) { doc.addPage(); y = 20 }
    if (ri % 2 === 0) {
      doc.setFillColor(246, 248, 252)
      doc.rect(14, y - 4, tableW, 7, 'F')
    }
    doc.setFontSize(8)
    x = 16
    const cells = Array.isArray(row) ? row : columns.map(c => row[c.key] ?? '')
    cells.forEach((cell, i) => {
      doc.text(String(cell ?? ''), x, y, { maxWidth: colWidths[i] - 3 })
      x += colWidths[i]
    })
    y += 7
  })
  doc.setDrawColor(200, 200, 200)
  doc.line(14, y, w - 14, y)
  return y + 6
}

export function exportBudgetPDF(budgets) {
  const doc = new jsPDF()
  const totalAlloc = budgets.reduce((s, b) => s + (b.allocated || 0), 0)
  const totalSpent = budgets.reduce((s, b) => s + (b.spent || 0), 0)
  let y = addPageHeader(doc, 'Budget Report',
    `Allocated: $${totalAlloc.toLocaleString()} · Spent: $${totalSpent.toLocaleString()} · Utilization: ${totalAlloc > 0 ? ((totalSpent / totalAlloc) * 100).toFixed(1) : 0}%`)
  drawTable(doc, y,
    [{ label: 'Category', key: 'category', w: 2 }, { label: 'Description', key: 'description', w: 3 },
     { label: 'Allocated', key: '_alloc', w: 1.5 }, { label: 'Spent', key: '_spent', w: 1.5 },
     { label: 'Util %', key: '_util', w: 1 }, { label: 'Status', key: '_status', w: 1.5 }],
    budgets.map(b => ({
      category: b.category, description: b.description,
      _alloc: `$${(b.allocated || 0).toLocaleString()}`,
      _spent: `$${(b.spent || 0).toLocaleString()}`,
      _util: b.allocated > 0 ? `${((b.spent / b.allocated) * 100).toFixed(0)}%` : '—',
      _status: (b.status || '').replace(/_/g, ' '),
    }))
  )
  doc.save('budget-report.pdf')
}

export function exportRiskPDF(risks) {
  const doc = new jsPDF('landscape')
  let y = addPageHeader(doc, 'Risk Register',
    `${risks.length} total · ${risks.filter(r => r.severity === 'high').length} high severity · ${risks.filter(r => r.status === 'open').length} open`)
  drawTable(doc, y,
    [{ label: 'Title', key: 'title', w: 3 }, { label: 'Category', key: 'category', w: 1.5 },
     { label: 'Severity', key: 'severity', w: 1 }, { label: 'Likelihood', key: 'likelihood', w: 1 },
     { label: 'Status', key: 'status', w: 1 }, { label: 'Owner', key: 'owner', w: 1.5 },
     { label: 'Mitigation', key: 'mitigation', w: 3.5 }],
    risks
  )
  doc.save('risk-register.pdf')
}

export function exportCompliancePDF(compliance) {
  const doc = new jsPDF('landscape')
  let y = addPageHeader(doc, 'Compliance Report',
    `${compliance.length} items · ${compliance.filter(c => c.status === 'active').length} active · ${compliance.filter(c => c.status === 'expired').length} expired`)
  drawTable(doc, y,
    [{ label: 'Title', key: 'title', w: 3 }, { label: 'Type', key: 'type', w: 1 },
     { label: 'Status', key: 'status', w: 1 }, { label: 'Issued', key: 'issuedDate', w: 1.5 },
     { label: 'Expires', key: 'expiryDate', w: 1.5 }, { label: 'Authority', key: 'authority', w: 2 },
     { label: 'Project', key: 'project', w: 2 }],
    compliance
  )
  doc.save('compliance-report.pdf')
}

export function exportProjectsPDF(projects) {
  const doc = new jsPDF('landscape')
  const totalBudget = projects.reduce((s, p) => s + (p.budget || 0), 0)
  let y = addPageHeader(doc, 'Project Portfolio',
    `${projects.length} projects · Portfolio budget: $${totalBudget.toLocaleString()}`)
  drawTable(doc, y,
    [{ label: 'Project Name', key: 'name', w: 3 }, { label: 'Status', key: '_status', w: 1.2 },
     { label: 'Phase', key: 'phase', w: 1.5 }, { label: 'Budget', key: '_budget', w: 1.5 },
     { label: 'Spent', key: '_spent', w: 1.5 }, { label: 'Progress', key: '_prog', w: 1 },
     { label: 'Manager', key: 'manager', w: 1.8 }, { label: 'End Date', key: 'endDate', w: 1.5 }],
    projects.map(p => ({
      name: p.name, _status: (p.status || '').replace(/_/g, ' '), phase: p.phase,
      _budget: `$${(p.budget || 0).toLocaleString()}`, _spent: `$${(p.spent || 0).toLocaleString()}`,
      _prog: `${p.progress || 0}%`, manager: p.manager, endDate: p.endDate || '—',
    }))
  )
  doc.save('project-portfolio.pdf')
}
