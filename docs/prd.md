# Product Requirements Document — ConstructHub v1.0

**Author:** Vignesh Krishnan  
**Status:** Approved  
**Last updated:** March 2026  
**Target release:** v1.0 (current)

---

## 1. Problem Statement

Construction project managers operate across 3–5 disconnected tools per project — spreadsheets for budgets, email for compliance permits, Notion for risk logs, WhatsApp for escalations. This fragmentation has three downstream effects:

1. **Status reports take 3+ hours/week** (source: 6 user interviews) because data lives in silos
2. **Permit lapses go undetected** — 3 of 6 interviewed PMs experienced a work stoppage in the past 12 months due to a missed expiry
3. **Risk accumulation is invisible** — risk registers are filed at project start and never re-opened until an audit

**Opportunity:** A single, role-aware interface that collapses the full construction project lifecycle into one tool — with proactive alerting and AI assistance.

---

## 2. Goals and Success Metrics

| Goal | Metric | Target |
|---|---|---|
| Reduce status-reporting time | Minutes per weekly report | < 20 min (from ~3 hrs) |
| Eliminate permit lapses | Permit expiry misses per quarter | 0 |
| Surface risk accumulation proactively | Time from risk creation to PM awareness | < 1 hour |
| Enable structured feature feedback from field | % of feature requests with RICE score | 100% |

---

## 3. Non-Goals (v1.0)

- Real-time multi-user collaboration (WebSocket sync) — planned for v2
- Mobile native app — responsive web only for v1
- ERP / accounting integration — out of scope until customer validation
- Offline-first sync — data lives in `localStorage`; backend sync deferred

---

## 4. User Personas

See [docs/user-research.md](./user-research.md) for full interview notes and persona cards.

**Primary:** "Overloaded Omar" — Senior PM, 12y experience, drowning in status reports  
**Secondary:** "Checklist Carol" — Site Supervisor, compliance-driven, permit-anxiety  
**Tertiary:** "Invisible Ivan" — Field Inspector, wants his feedback to matter  

---

## 5. Feature Requirements

### 5.1 Operations Core

#### Budget Tracker
- **P0:** Line-item budgets with allocated vs spent tracking
- **P0:** Variance heatmap (red/amber/green based on utilization %)
- **P0:** Burn-rate projection — flag if remaining budget covers < 3 months at current pace
- **P1:** CSV and PDF export with project branding
- **P2:** Budget-to-actuals trend chart (month-over-month)

#### Risk Register
- **P0:** Severity × likelihood matrix with mitigation ownership assignment
- **P0:** Status workflow: open → in_progress → monitoring → resolved
- **P0:** "Risk Cluster" alert when ≥ 3 high-severity items are open simultaneously
- **P1:** Risk heatmap visualization
- **P2:** Automated escalation email (requires backend — deferred)

#### Compliance / Permit Tracker
- **P0:** Permit registry with issued date, expiry date, issuing authority
- **P0:** Tiered expiry alerts: info at 60 days, warning at 30 days, critical at 14 days, danger at expiry
- **P0:** Alerts re-evaluated reactively on every data change (not just page load)
- **P1:** Bulk CSV import for migrating existing permit registers

#### Asset Management
- **P0:** Equipment registry with status (available / in_use / maintenance / retired)
- **P0:** Maintenance schedule tracking with overdue detection for in-use assets
- **P0:** Fleet downtime alert when > 25% of assets are in maintenance simultaneously
- **P1:** Asset utilization chart

#### Project Hub
- **P0:** Project cards with phase, status, priority, budget, spend, progress
- **P0:** Overdue detection — flag projects past `endDate` that aren't marked complete
- **P0:** On-hold project count surfaced in anomaly alerts
- **P1:** Gantt timeline view (separate module)

### 5.2 Intelligence + Analytics

#### AI Analytics
- **P0:** Natural-language query interface across all platform data
- **P0:** Multi-provider support: Demo, Ollama (local), Groq, Gemini, WebLLM (in-browser)
- **P0:** In-browser inference via WebGPU — no data leaves the device
- **P1:** Suggested queries based on current data state
- **P2:** Scheduled insight summaries (requires backend — deferred)

#### Anomaly Detection
- **P0:** Rule engine evaluates all business rules on every data mutation
- **P0:** Alerts surfaced to notification drawer with category, type (info/warning/danger), and recommendation
- **P0:** All rules are pure functions — unit-tested, no side effects

### 5.3 Product Management Tooling

#### OKR / Goal Tracking
- **P0:** Objectives with multiple key results; progress rings (% complete)
- **P0:** Check-in history with sparkline trend (last 10 check-ins per KR)
- **P1:** Cross-goal progress summary on Dashboard

#### Feature Request Board
- **P0:** RICE scoring (Reach × Impact × Confidence ÷ Effort)
- **P0:** Community upvoting — one vote per user, voters list stored
- **P0:** Status workflow: Under Review → Planned → In Progress → Completed / Declined
- **P1:** Sort by RICE score or vote count

#### Roadmap
- **P0:** Quarterly initiative board (Q1–Q2 2026)
- **P0:** Category and status filtering
- **P1:** Drag-and-drop quarter reassignment (deferred — mouse interactions complex on mobile)

#### Stakeholder Map
- **P0:** Interest × Influence 2D scatter with auto-strategy assignment
- **P0:** Strategy quadrants: Manage Closely / Keep Satisfied / Keep Informed / Monitor
- **P0:** CRUD registry with role, organization, notes
- **P1:** Export stakeholder matrix as PDF

#### NPS Survey
- **P0:** In-app survey with 0–10 scale input and respondent notes
- **P0:** Score distribution chart (Promoters / Passives / Detractors)
- **P0:** NPS trend line across all submissions
- **P0:** Anomaly alert when NPS average drops below 5 or detractor rate exceeds 35%
- **P1:** Per-role NPS segmentation

#### Release Notes
- **P0:** Versioned changelog entries with semver tagging
- **P0:** Entry type classification: Feature / Bug Fix / Security / Improvement
- **P0:** Markdown preview before publish
- **P1:** Diff view comparing two versions side-by-side

#### PRD Generator
- **P0:** Structured form (problem, goals, personas, requirements, constraints) → finished PRD markdown
- **P0:** AI-assisted content generation using the active AI provider
- **P0:** Live markdown preview with copy and `.md` download
- **P1:** Save and resume draft PRDs
- **P2:** Template library for different PRD formats (feature, initiative, spike)

### 5.4 Access Control

- **P0:** Four role types: Product Owner, Site Supervisor, Contractor, Field Inspector
- **P0:** Permission matrix enforced at route level via `<PermissionGuard>`
- **P0:** Unauthorized access silently redirects — no error pages exposed to unpermissioned users
- **P1:** Custom role creation (deferred — requires backend)

---

## 6. Technical Constraints

| Constraint | Decision |
|---|---|
| No backend in v1 | All persistence via `localStorage` with a thin `db.js` wrapper |
| No secrets in git | API keys entered at runtime by user, stored in `localStorage` |
| WebLLM requires COOP/COEP headers | Set in `vite.config.js` for dev; must be set at CDN/server level in prod |
| Bundle size | WebLLM is lazy-loaded (only fetches on `/analytics` route) — initial bundle < 410 kB gzip |
| PDF export | Constructed directly in jsPDF from data (not html2canvas screenshot) — deterministic output |

---

## 7. Out of Scope — Future Roadmap

| Feature | Priority | Notes |
|---|---|---|
| Real-time multi-user sync | High | Requires WebSocket backend |
| Mobile native app | Medium | Responsive web satisfies v1 requirements |
| Push notifications for permit expiry | High | Requires service worker + backend |
| ERP / accounting integration | Low | Validate demand first |
| Custom role builder | Medium | Requires backend permissions service |
| Offline sync | Medium | Service worker + conflict resolution complex |

---

## 8. Open Questions (resolved)

| Question | Resolution |
|---|---|
| How do we handle AI keys securely without a backend? | Runtime entry by user; keys stored in localStorage; never committed |
| How do we avoid WebLLM blocking initial page load? | `React.lazy()` on AIAnalytics — WebLLM chunk only loads on `/analytics` |
| How do we make anomaly detection testable? | Pure functions in `anomalyService.js`; 24 unit tests in `src/__tests__/` |
