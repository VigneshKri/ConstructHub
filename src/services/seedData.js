import { db } from './db'

function uid() { return crypto.randomUUID() }
function ts() { return new Date().toISOString() }

const SEED_KEY = 'seeded_v5'

export function seedData() {
  if (db.get(SEED_KEY)) return
  db.set(SEED_KEY, true)

  // ─── Projects ──────────────────────────────────────────────────────────────
  db.set('projects', [
    { id: uid(), name: 'Riverside Tower Complex', status: 'in_progress', phase: 'Construction', budget: 4200000, spent: 2850000, startDate: '2024-03-01', endDate: '2025-09-30', manager: 'Sarah Chen', location: 'Austin, TX', progress: 68, priority: 'high', createdAt: ts() },
    { id: uid(), name: 'Harbor Bridge Renovation', status: 'planning', phase: 'Design', budget: 1800000, spent: 234000, startDate: '2024-07-15', endDate: '2025-12-31', manager: 'Marcus Brown', location: 'Portland, OR', progress: 12, priority: 'medium', createdAt: ts() },
    { id: uid(), name: 'Green Valley Solar Farm', status: 'in_progress', phase: 'Commissioning', budget: 6500000, spent: 5890000, startDate: '2023-11-01', endDate: '2024-08-15', manager: 'Lisa Park', location: 'Phoenix, AZ', progress: 91, priority: 'high', createdAt: ts() },
    { id: uid(), name: 'Downtown Office Park', status: 'completed', phase: 'Handover', budget: 2200000, spent: 2145000, startDate: '2023-06-01', endDate: '2024-04-30', manager: 'James Holt', location: 'Denver, CO', progress: 100, priority: 'low', createdAt: ts() },
    { id: uid(), name: 'Airport Terminal Expansion', status: 'on_hold', phase: 'Procurement', budget: 9800000, spent: 1240000, startDate: '2024-09-01', endDate: '2026-03-31', manager: 'Priya Nair', location: 'Dallas, TX', progress: 8, priority: 'high', createdAt: ts() },
  ])

  // ─── Budget line items ──────────────────────────────────────────────────────
  db.set('budgets', [
    { id: uid(), projectId: null, category: 'Labor', description: 'Foundation & structural crew', allocated: 850000, spent: 812000, status: 'over_budget', createdAt: ts() },
    { id: uid(), projectId: null, category: 'Materials', description: 'Concrete, rebar, and structural steel', allocated: 1200000, spent: 943000, status: 'on_track', createdAt: ts() },
    { id: uid(), projectId: null, category: 'Equipment', description: 'Cranes, excavators, and lifts', allocated: 420000, spent: 398000, status: 'on_track', createdAt: ts() },
    { id: uid(), projectId: null, category: 'Subcontractors', description: 'Electrical & plumbing subcontract', allocated: 680000, spent: 720000, status: 'over_budget', createdAt: ts() },
    { id: uid(), projectId: null, category: 'Permits & Compliance', description: 'All regulatory fees', allocated: 85000, spent: 61000, status: 'under_budget', createdAt: ts() },
    { id: uid(), projectId: null, category: 'Contingency', description: '10% contingency reserve', allocated: 420000, spent: 125000, status: 'under_budget', createdAt: ts() },
    { id: uid(), projectId: null, category: 'Design & Architecture', description: 'Architectural and engineering fees', allocated: 290000, spent: 245000, status: 'on_track', createdAt: ts() },
  ])

  // ─── Assets ─────────────────────────────────────────────────────────────────
  db.set('assets', [
    { id: uid(), name: 'Caterpillar 320 Excavator', type: 'Heavy Equipment', status: 'in_use', location: 'Site A', purchaseDate: '2022-04-10', value: 285000, lastMaintenance: '2024-10-15', nextMaintenance: '2025-04-15', serialNumber: 'CAT-320-7834', assignedTo: 'Riverside Tower', createdAt: ts() },
    { id: uid(), name: 'Liebherr LTM 1060 Crane', type: 'Lifting Equipment', status: 'in_use', location: 'Site A', purchaseDate: '2021-08-20', value: 820000, lastMaintenance: '2024-11-01', nextMaintenance: '2025-05-01', serialNumber: 'LTM-1060-2341', assignedTo: 'Riverside Tower', createdAt: ts() },
    { id: uid(), name: 'Concrete Mixer Truck #1', type: 'Vehicles', status: 'maintenance', location: 'Depot', purchaseDate: '2020-03-15', value: 145000, lastMaintenance: '2024-12-01', nextMaintenance: '2025-03-01', serialNumber: 'CMT-8823-11', assignedTo: null, createdAt: ts() },
    { id: uid(), name: 'Aerial Work Platform JLG', type: 'Lifting Equipment', status: 'available', location: 'Warehouse B', purchaseDate: '2023-01-20', value: 68000, lastMaintenance: '2024-09-20', nextMaintenance: '2025-03-20', serialNumber: 'JLG-AWP-5512', assignedTo: null, createdAt: ts() },
    { id: uid(), name: 'FLIR Thermal Camera', type: 'Inspection Equipment', status: 'in_use', location: 'Site B', purchaseDate: '2023-05-10', value: 12000, lastMaintenance: '2024-08-10', nextMaintenance: '2025-02-10', serialNumber: 'FLIR-E85-9920', assignedTo: 'Harbor Bridge', createdAt: ts() },
    { id: uid(), name: 'Volvo A25H Articulated Truck', type: 'Vehicles', status: 'retired', location: 'Depot', purchaseDate: '2018-06-01', value: 0, lastMaintenance: '2023-12-01', nextMaintenance: null, serialNumber: 'VOL-A25H-4421', assignedTo: null, createdAt: ts() },
  ])

  // ─── Risks ───────────────────────────────────────────────────────────────
  db.set('risks', [
    { id: uid(), title: 'Foundation soil instability at Site A', category: 'Geotechnical', severity: 'high', likelihood: 'medium', status: 'open', mitigation: 'Conduct additional soil testing and revise foundation design. Engage geotechnical specialist.', owner: 'Marcus Brown', project: 'Riverside Tower', createdAt: ts() },
    { id: uid(), title: 'Steel supply chain delays', category: 'Supply Chain', severity: 'high', likelihood: 'high', status: 'in_progress', mitigation: 'Pre-order 20% additional stock. Identify 2 alternate suppliers in the region.', owner: 'Sarah Chen', project: 'All Projects', createdAt: ts() },
    { id: uid(), title: 'Subcontractor insolvency risk', category: 'Financial', severity: 'medium', likelihood: 'low', status: 'open', mitigation: 'Require performance bonds. Monthly financial health checks.', owner: 'James Holt', project: 'Harbor Bridge', createdAt: ts() },
    { id: uid(), title: 'Extreme weather events', category: 'Environmental', severity: 'medium', likelihood: 'medium', status: 'monitoring', mitigation: 'Weather insurance policy. Construction schedule buffers added.', owner: 'Lisa Park', project: 'Green Valley Solar', createdAt: ts() },
    { id: uid(), title: 'Permit approval delays', category: 'Regulatory', severity: 'low', likelihood: 'medium', status: 'resolved', mitigation: 'Engaged regulatory consultant. All permits submitted 8 weeks early.', owner: 'Priya Nair', project: 'Airport Terminal', createdAt: ts() },
    { id: uid(), title: 'Worker safety incident risk', category: 'Safety', severity: 'high', likelihood: 'low', status: 'monitoring', mitigation: 'Daily safety briefings. Updated PPE requirements. Independent safety audit scheduled.', owner: 'Sarah Chen', project: 'All Projects', createdAt: ts() },
  ])

  // ─── Compliance ──────────────────────────────────────────────────────────
  db.set('compliance', [
    { id: uid(), title: 'Building Construction Permit – Site A', type: 'Permit', status: 'active', issuedDate: '2024-01-15', expiryDate: '2025-07-15', authority: 'Austin City Planning', referenceNumber: 'BCP-2024-1847', project: 'Riverside Tower', notes: '', createdAt: ts() },
    { id: uid(), title: 'Environmental Impact Assessment', type: 'Certification', status: 'active', issuedDate: '2023-11-20', expiryDate: '2025-11-20', authority: 'EPA Region 6', referenceNumber: 'EIA-2023-0934', project: 'Green Valley Solar', notes: 'Annual review required', createdAt: ts() },
    { id: uid(), title: 'Electrical Work License – Site A', type: 'License', status: 'expiring_soon', issuedDate: '2022-06-01', expiryDate: '2025-04-01', authority: 'TX State Electrical Board', referenceNumber: 'EWL-TX-22-5512', project: 'Riverside Tower', notes: 'Renewal application submitted', createdAt: ts() },
    { id: uid(), title: 'OSHA Site Safety Certification', type: 'Certification', status: 'active', issuedDate: '2024-04-10', expiryDate: '2025-04-10', authority: 'OSHA Regional Office', referenceNumber: 'OSHA-2024-8821', project: 'All Projects', notes: '', createdAt: ts() },
    { id: uid(), title: 'Bridge Work Special Permit', type: 'Permit', status: 'pending', issuedDate: null, expiryDate: null, authority: 'Portland DOT', referenceNumber: 'REQ-PDX-2024-0231', project: 'Harbor Bridge', notes: 'Submitted 2025-01-10, awaiting approval', createdAt: ts() },
    { id: uid(), title: 'Crane Operator Certification – J. Martinez', type: 'Certification', status: 'expired', issuedDate: '2022-03-01', expiryDate: '2024-03-01', authority: 'NCCCO', referenceNumber: 'NCCCO-2022-3341', project: 'Riverside Tower', notes: 'Renewal in progress', createdAt: ts() },
  ])

  // ─── Feature Requests ────────────────────────────────────────────────────
  db.set('features', [
    { id: uid(), title: 'Offline mobile sync for field inspectors', description: 'Allow field data collection without internet, sync when back online.', status: 'Planned', reach: 80, impact: 9, confidence: 70, effort: 8, votes: 42, requestedBy: 'field_inspector', tags: ['mobile', 'offline'], createdAt: ts() },
    { id: uid(), title: 'Gantt chart view for project scheduling', description: 'Interactive Gantt chart with dependency lines and critical path highlighting.', status: 'In Progress', reach: 60, impact: 8, confidence: 90, effort: 13, votes: 38, requestedBy: 'site_supervisor', tags: ['scheduling', 'visualization'], createdAt: ts() },
    { id: uid(), title: 'Automated weekly PDF report emails', description: 'Schedule and email PDF reports to stakeholders without manual export.', status: 'Under Review', reach: 40, impact: 6, confidence: 80, effort: 5, votes: 21, requestedBy: 'product_owner', tags: ['automation', 'reporting'], createdAt: ts() },
    { id: uid(), title: 'QR code asset scanning', description: 'Generate and scan QR codes on physical assets for quick status lookup.', status: 'Planned', reach: 50, impact: 7, confidence: 85, effort: 6, votes: 29, requestedBy: 'contractor', tags: ['assets', 'mobile'], createdAt: ts() },
    { id: uid(), title: 'Budget variance threshold alerts', description: 'Auto-trigger alerts when any budget line exceeds configurable threshold.', status: 'Completed', reach: 70, impact: 8, confidence: 95, effort: 3, votes: 35, requestedBy: 'product_owner', tags: ['budget', 'alerts'], createdAt: ts() },
  ])

  // ─── Roadmap ────────────────────────────────────────────────────────────
  db.set('roadmap', [
    { id: uid(), title: 'Core Workflow MVP', description: 'Budget, Asset, Project, Risk, and Compliance modules launch.', quarter: 'Q1 2025', status: 'completed', category: 'Core Platform', priority: 'high', team: 'Engineering', createdAt: ts() },
    { id: uid(), title: 'AI Analytics Integration', description: 'Multi-provider AI for natural language querying of all platform data.', quarter: 'Q2 2025', status: 'completed', category: 'AI/ML', priority: 'high', team: 'Engineering', createdAt: ts() },
    { id: uid(), title: 'Mobile-Responsive PWA', description: 'Progressive Web App with offline support and installable shell.', quarter: 'Q2 2025', status: 'in_progress', category: 'Mobile', priority: 'high', team: 'Frontend', createdAt: ts() },
    { id: uid(), title: 'Third-party ERP Integration', description: 'Sync with SAP and Oracle Primavera for budget and schedule data.', quarter: 'Q3 2025', status: 'planned', category: 'Integrations', priority: 'medium', team: 'Backend', createdAt: ts() },
    { id: uid(), title: 'Real-time Collaboration', description: 'Multi-user live editing with conflict resolution and presence indicators.', quarter: 'Q3 2025', status: 'planned', category: 'Collaboration', priority: 'medium', team: 'Engineering', createdAt: ts() },
    { id: uid(), title: 'Predictive Budget Analytics', description: 'ML model to forecast budget overruns based on historical patterns.', quarter: 'Q4 2025', status: 'planned', category: 'AI/ML', priority: 'medium', team: 'Data Science', createdAt: ts() },
    { id: uid(), title: 'Native Mobile Apps', description: 'iOS and Android apps with full offline-first architecture.', quarter: 'Q4 2025', status: 'exploring', category: 'Mobile', priority: 'high', team: 'Mobile', createdAt: ts() },
    { id: uid(), title: 'Marketplace & Plugin System', description: 'Open API and partner integrations marketplace.', quarter: 'Q1 2026', status: 'exploring', category: 'Platform', priority: 'low', team: 'Ecosystem', createdAt: ts() },
  ])

  // ─── Goals (OKRs) ──────────────────────────────────────────────────────
  const g1id = uid(), g2id = uid(), g3id = uid()
  db.set('goals', [
    {
      id: g1id, title: 'Achieve product-market fit in mid-market construction', quarter: 'Q2 2025', status: 'in_progress', category: 'Growth', owner: 'Product Owner', createdAt: ts(),
      keyResults: [
        { id: uid(), title: 'Reach 500 active projects tracked on platform', current: 380, target: 500, unit: 'projects', status: 'in_progress' },
        { id: uid(), title: 'Achieve NPS score of 45+', current: 42, target: 45, unit: 'points', status: 'in_progress' },
        { id: uid(), title: 'Reduce onboarding time to under 15 minutes', current: 18, target: 15, unit: 'minutes', status: 'in_progress' },
      ]
    },
    {
      id: g2id, title: 'Improve platform reliability and performance', quarter: 'Q2 2025', status: 'on_track', category: 'Engineering', owner: 'Engineering Lead', createdAt: ts(),
      keyResults: [
        { id: uid(), title: 'Achieve 99.9% uptime SLA', current: 99.7, target: 99.9, unit: '%', status: 'in_progress' },
        { id: uid(), title: 'Page load time under 2 seconds', current: 1.8, target: 2, unit: 'seconds', status: 'completed' },
        { id: uid(), title: 'Zero critical security vulnerabilities', current: 0, target: 0, unit: 'vulns', status: 'completed' },
      ]
    },
    {
      id: g3id, title: 'Launch AI-powered insights for all paid tiers', quarter: 'Q3 2025', status: 'planned', category: 'Product', owner: 'Product Owner', createdAt: ts(),
      keyResults: [
        { id: uid(), title: 'Deploy to 3 cloud AI providers', current: 2, target: 3, unit: 'providers', status: 'in_progress' },
        { id: uid(), title: 'AI query satisfaction rate above 85%', current: 0, target: 85, unit: '%', status: 'not_started' },
        { id: uid(), title: 'Reach 1000 AI queries per week', current: 340, target: 1000, unit: 'queries', status: 'in_progress' },
      ]
    },
  ])

  // ─── Stakeholders ────────────────────────────────────────────────────────
  db.set('stakeholders', [
    { id: uid(), name: 'Alex Morgan', role: 'Product Owner', organization: 'ConstructHub', interest: 88, influence: 92, strategy: 'manage_closely', notes: 'Primary product sponsor and decision-maker', createdAt: ts() },
    { id: uid(), name: 'Austin City Planning', role: 'Regulatory Authority', organization: 'City of Austin', interest: 35, influence: 90, strategy: 'keep_satisfied', notes: 'Issues and reviews all construction permits for Site A', createdAt: ts() },
    { id: uid(), name: 'PrimeMix Concrete', role: 'Supplier', organization: 'PrimeMix Co.', interest: 30, influence: 25, strategy: 'monitor', notes: 'Main concrete supplier — $480k contract value', createdAt: ts() },
    { id: uid(), name: 'CBD Community Board', role: 'Community Rep', organization: 'Austin CBD Assoc.', interest: 72, influence: 38, strategy: 'keep_informed', notes: 'Concerned about construction noise and traffic rerouting', createdAt: ts() },
    { id: uid(), name: 'Marcus Brown', role: 'Site Supervisor', organization: 'ConstructHub', interest: 88, influence: 65, strategy: 'manage_closely', notes: 'Day-to-day site lead — key escalation owner', createdAt: ts() },
    { id: uid(), name: 'BuildSafe Insurance', role: 'Insurer', organization: 'BuildSafe Ltd', interest: 22, influence: 58, strategy: 'keep_satisfied', notes: 'All-risk policy holder. Claims can stop the project.', createdAt: ts() },
    { id: uid(), name: 'IronBridge Investors', role: 'Financial Investor', organization: 'IronBridge Capital', interest: 60, influence: 85, strategy: 'manage_closely', notes: 'Equity investors with board approval rights on >$1M spend', createdAt: ts() },
  ])

  // ─── OKR Check-ins (historical trend data) ───────────────────────────────
  const dAgo = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return d.toISOString() }
  db.set('okr_checkins', [
    // Goal 1 — Product-market fit KR1: projects tracked
    { id: uid(), goalId: g1id, krTitle: 'Reach 500 active projects tracked on platform', value: 285, note: 'Q1 starting baseline', createdAt: dAgo(90) },
    { id: uid(), goalId: g1id, krTitle: 'Reach 500 active projects tracked on platform', value: 320, note: 'New enterprise cohort onboarded', createdAt: dAgo(60) },
    { id: uid(), goalId: g1id, krTitle: 'Reach 500 active projects tracked on platform', value: 355, note: 'Mid-market push working', createdAt: dAgo(30) },
    { id: uid(), goalId: g1id, krTitle: 'Reach 500 active projects tracked on platform', value: 380, note: 'On track — 5 new clients this week', createdAt: dAgo(0) },
    // Goal 1 KR2: NPS
    { id: uid(), goalId: g1id, krTitle: 'Achieve NPS score of 45+', value: 38, note: 'Post-Q4 survey', createdAt: dAgo(75) },
    { id: uid(), goalId: g1id, krTitle: 'Achieve NPS score of 45+', value: 40, note: 'Improved after UX refresh', createdAt: dAgo(45) },
    { id: uid(), goalId: g1id, krTitle: 'Achieve NPS score of 45+', value: 42, note: 'Steady improvement', createdAt: dAgo(10) },
    // Goal 2 — Engineering KR1: uptime
    { id: uid(), goalId: g2id, krTitle: 'Achieve 99.9% uptime SLA', value: 99.2, note: 'Incident in wk 3 impacted SLA', createdAt: dAgo(80) },
    { id: uid(), goalId: g2id, krTitle: 'Achieve 99.9% uptime SLA', value: 99.5, note: 'Infra upgrade deployed', createdAt: dAgo(50) },
    { id: uid(), goalId: g2id, krTitle: 'Achieve 99.9% uptime SLA', value: 99.7, note: 'New CDN configuration stable', createdAt: dAgo(15) },
    // Goal 3 — AI KR3: queries/week
    { id: uid(), goalId: g3id, krTitle: 'Reach 1000 AI queries per week', value: 120, note: 'Internal beta', createdAt: dAgo(70) },
    { id: uid(), goalId: g3id, krTitle: 'Reach 1000 AI queries per week', value: 210, note: 'Added Groq provider', createdAt: dAgo(42) },
    { id: uid(), goalId: g3id, krTitle: 'Reach 1000 AI queries per week', value: 340, note: 'Demo mode driving exploration', createdAt: dAgo(14) },
  ])

  // ─── NPS Responses ───────────────────────────────────────────────────────
  db.set('nps', [
    { id: uid(), score: 9, comment: 'Excellent budget tracking interface, saves hours per week.', role: 'site_supervisor', date: '2025-01-10' },
    { id: uid(), score: 10, comment: 'The AI analytics feature is incredibly useful for reporting.', role: 'product_owner', date: '2025-01-12' },
    { id: uid(), score: 7, comment: 'Solid tool, would love better mobile experience.', role: 'field_inspector', date: '2025-01-14' },
    { id: uid(), score: 4, comment: 'Risk module is hard to navigate, needs redesign.', role: 'contractor', date: '2025-01-15' },
    { id: uid(), score: 8, comment: 'Great for tracking compliance documents.', role: 'site_supervisor', date: '2025-01-16' },
    { id: uid(), score: 9, comment: 'OKR tracking has made our quarterly reviews much smoother.', role: 'product_owner', date: '2025-01-18' },
    { id: uid(), score: 6, comment: 'Feature request board is a nice touch but needs email notifications.', role: 'contractor', date: '2025-01-20' },
    { id: uid(), score: 10, comment: 'Replacing our spreadsheets entirely. Team loves it.', role: 'site_supervisor', date: '2025-01-22' },
    { id: uid(), score: 3, comment: 'Too many clicks to add a budget item. UX needs simplification.', role: 'field_inspector', date: '2025-01-24' },
    { id: uid(), score: 9, comment: 'Command palette (Ctrl+K) is a game changer.', role: 'product_owner', date: '2025-01-26' },
    { id: uid(), score: 8, comment: 'Asset management module works well, easy to track equipment.', role: 'contractor', date: '2025-01-28' },
    { id: uid(), score: 5, comment: 'Loading times are a bit slow on large datasets.', role: 'site_supervisor', date: '2025-02-01' },
  ])

  // ─── Release notes ──────────────────────────────────────────────────────
  db.set('releases', [
    { id: uid(), version: '1.6.0', date: '2025-03-10', type: 'minor', summary: 'Gantt Chart, Stakeholder Map, Retention Analytics & PRD Generator', changes: [
      { type: 'feature', text: 'Interactive Gantt chart with zoom, today marker, and PDF export' },
      { type: 'feature', text: 'Stakeholder influence/interest map with auto-strategy recommendations' },
      { type: 'feature', text: 'Cohort retention heatmap with predictive churn insights' },
      { type: 'feature', text: 'AI-powered PRD generator with markdown output, copy, and download' },
      { type: 'feature', text: 'OKR check-in sparklines for key result trend tracking' },
      { type: 'feature', text: 'Anomaly detection engine with real-time alert generation' },
    ]},
    { id: uid(), version: '1.5.0', date: '2025-02-15', type: 'minor', summary: 'AI Analytics & Multi-Provider Support', changes: [
      { type: 'feature', text: 'Multi-provider AI: Ollama, Groq, Gemini, and in-browser WebLLM' },
      { type: 'feature', text: 'Natural language queries across all platform data' },
      { type: 'feature', text: 'Demo mode for instant exploration without an API key' },
    ]},
    { id: uid(), version: '1.4.0', date: '2025-01-20', type: 'minor', summary: 'OKR Goal Tracking & Feature Board', changes: [
      { type: 'feature', text: 'Objectives & Key Results module with progress rings' },
      { type: 'feature', text: 'Feature request board with RICE scoring and community voting' },
    ]},
    { id: uid(), version: '1.3.0', date: '2024-12-10', type: 'minor', summary: 'Command Palette & Onboarding Tour', changes: [
      { type: 'feature', text: 'Ctrl+K / Cmd+K command palette with fuzzy search across pages and data' },
      { type: 'feature', text: '7-step interactive onboarding tour for new users' },
    ]},
    { id: uid(), version: '1.2.1', date: '2024-11-28', type: 'patch', summary: 'Budget Variance Calculation Fix', changes: [
      { type: 'bugfix', text: 'Fixed incorrect variance percentage when budget allocated is zero' },
      { type: 'improvement', text: 'Improved edge-case handling in PDF export' },
    ]},
    { id: uid(), version: '1.2.0', date: '2024-11-15', type: 'minor', summary: 'PDF Export & Notification Center', changes: [
      { type: 'feature', text: 'Print-optimized PDF reports for budget, risk, compliance, and projects' },
      { type: 'feature', text: 'Anomaly alerts for budget overruns and expiring permits' },
    ]},
    { id: uid(), version: '1.1.0', date: '2024-10-01', type: 'minor', summary: 'Dark Mode & Theme System', changes: [
      { type: 'feature', text: 'Full dark mode with system preference detection' },
      { type: 'improvement', text: 'Theme persisted across browser sessions' },
    ]},
    { id: uid(), version: '1.0.0', date: '2024-09-01', type: 'major', summary: 'Initial Release — Core Workflows', changes: [
      { type: 'feature', text: 'Budget Tracker with line-item variance analysis and CSV/PDF export' },
      { type: 'feature', text: 'Asset Management with status lifecycle and maintenance scheduling' },
      { type: 'feature', text: 'Project Hub with phase-based card view' },
      { type: 'feature', text: 'Risk Register with severity × likelihood scoring matrix' },
      { type: 'feature', text: 'Compliance module with permit expiry tracking' },
      { type: 'feature', text: 'Role-based access control with 4 user roles' },
    ]},
  ])
}
