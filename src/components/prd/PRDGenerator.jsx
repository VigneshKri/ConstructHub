import { useState } from 'react'
import { FileText, RefreshCw, Copy, Download, ChevronDown, ChevronUp } from 'lucide-react'
import { queryAI, getAIConfig } from '../../services/aiService'
import { useNotification } from '../../contexts/NotificationContext'
import './PRDGenerator.css'

const URGENCY = ['Low', 'Medium', 'High', 'Critical']
const TARGET_USERS = ['All Roles', 'Product Owner', 'Site Supervisor', 'Contractor', 'Field Inspector']
const EMPTY = { title: '', problem: '', targetUsers: 'All Roles', urgency: 'Medium', metrics: '', constraints: '' }

function buildPrompt(form) {
  return `You are a senior product manager at a B2B SaaS construction management company. Generate a complete, detailed PRD (Product Requirements Document) for the following feature.

Feature Title: ${form.title}
Problem Statement: ${form.problem}
Target Users: ${form.targetUsers}
Priority: ${form.urgency}
Success Metrics (hints): ${form.metrics || 'Not specified'}
Constraints: ${form.constraints || 'None specified'}

Write the PRD using these exact markdown sections:

## Overview
(2–3 sentence executive summary)

## Problem Statement
(Clear articulation of user pain, frequency, and business impact)

## Target Users & Use Cases
(Who uses this, in what context, with 3 scenario-based use cases)

## Proposed Solution
(Solution overview with key UX/product decisions explained)

## User Stories
(6 stories in "As a [role], I want [action] so that [outcome]" format)

## Success Metrics
(5 SMART KPIs with baseline and target values)

## Acceptance Criteria
(8 specific, testable done criteria)

## Risks & Mitigations
(Top 3 risks in a table with severity and mitigation strategy)

## Timeline & Milestones
(4-phase plan: Discovery → Design → Build → Launch with durations)

## Out of Scope (v1)
(5 items explicitly excluded from this release)`
}

function generateDemoPRD(form) {
  const t = form.title.trim() || 'Unnamed Feature'
  const u = form.targetUsers
  return `## Overview
${t} addresses a critical gap for ${u.toLowerCase()} users on ConstructHub. The feature solves: "${form.problem.trim() || 'an unspecified user pain point'}". This is a **${form.urgency} priority** initiative targeting measurable improvement in user efficiency and satisfaction.

## Problem Statement
${form.problem.trim() ? form.problem.trim() : `Users currently lack a streamlined way to accomplish key tasks related to ${t.toLowerCase()}. This leads to workarounds, manual processes, and avoidable time waste — directly impacting NPS and daily active usage.`}

**Impact**: Affects ${u} users on every work session. Estimated 30–45 minutes of lost productivity per user per week.

## Target Users & Use Cases
**Primary User**: ${u}

- **Use Case 1 — Daily Operations**: A ${u.toLowerCase()} opens ConstructHub during their morning workflow and needs ${t.toLowerCase()} to complete a core task without switching tools or exporting data.
- **Use Case 2 — Stakeholder Review**: During a weekly review meeting, the ${u.toLowerCase()} uses this feature to present current status with up-to-date data.
- **Use Case 3 — Onboarding**: A new ${u.toLowerCase()} discovers this feature through the in-app onboarding tour and self-serves without requiring support.

## Proposed Solution
Build a native ${t} interface within ConstructHub that enables ${u.toLowerCase()} users to complete the full workflow without leaving the platform.

**Key product decisions:**
- Native experience (no iframe/third-party embed) for consistent UX
- Role-based access: available to ${u}, read-only for Site Supervisor
- Offline-capable: data cached locally, synced on reconnect
- Follows ConstructHub design system (existing components, tokens, patterns)

## User Stories
1. As a ${u.toLowerCase()}, I want to initiate ${t.toLowerCase()} so that I can complete the workflow in one place.
2. As a ${u.toLowerCase()}, I want real-time save feedback so that I never lose in-progress work.
3. As a ${u.toLowerCase()}, I want to filter and search results so that I can find relevant records quickly.
4. As a ${u.toLowerCase()}, I want to export the data as PDF so that I can share it with stakeholders.
5. As a Product Owner, I want usage analytics for this feature so that I can measure adoption and prioritise follow-on work.
6. As a Site Supervisor, I want read-only access so that I can review data without accidental modifications.

## Success Metrics
${form.metrics
    ? form.metrics.split('\n').filter(Boolean).map(m => `- ${m.trim()}`).join('\n')
    : `- **Adoption**: 60% of eligible ${u} users active within 30 days of launch (baseline: 0%)
- **Task completion**: >85% of initiated flows reach a successful end state
- **Time-on-task**: 40% reduction vs current workaround (baseline: measured in discovery)
- **NPS impact**: +5 NPS points from ${u} segment within 60 days of launch
- **Support load**: Zero support tickets related to this workflow within 14 days post-launch`}

## Acceptance Criteria
- [ ] Feature is accessible to ${u} role; blocked with permission error for unauthorised roles
- [ ] All create/edit/delete operations persist correctly and survive page refresh
- [ ] Form validation prevents invalid submissions with inline, human-readable error messages
- [ ] Empty state includes a clear call-to-action (not a blank page)
- [ ] Mobile-responsive at 320px+ viewport widths with no horizontal overflow
- [ ] Keyboard-navigable: Tab, Enter, Escape work correctly throughout the flow
- [ ] Loading states displayed for all async operations taking >300ms
- [ ] PDF/CSV export produces a correctly formatted, stakeholder-ready document

## Risks & Mitigations
| Risk | Severity | Mitigation |
|---|---|---|
| Low adoption from ${u} if UX doesn't match mental model | High | Run 3 moderated user interviews before finalising wireframes. Iterate on prototype before build. |
| Performance degradation on large datasets | Medium | Implement pagination and virtual scrolling. Add data sampling for preview/analytics views. |
| Scope creep from stakeholder feature requests | Medium | Freeze v1 scope 2 weeks before dev start. Log all rejected items in the product backlog with rationale. |

## Timeline & Milestones
| Phase | Duration | Key Deliverables |
|---|---|---|
| Discovery & Design | 2 weeks | 3 user interviews, affinity map, wireframes, design review sign-off |
| Build — Core | 3 weeks | Full CRUD, permissions, basic UI, unit tests |
| Build — Polish | 1 week | Export, mobile responsiveness, animations, edge-case handling |
| QA & Launch | 1 week | End-to-end testing, stakeholder demo, phased rollout (10% → 100%) |

## Out of Scope (v1)
- Real-time multi-user collaborative editing
- Email or push notification triggers on state changes
- AI-powered auto-suggestions or smart defaults
- Third-party integrations (SAP, Oracle Primavera, Procore)
- Native iOS / Android app version`
}

// Minimal markdown → JSX renderer
function RenderMD({ text }) {
  if (!text) return null
  return (
    <div className="prd-body">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('## ')) return <h2 key={i} className="prd-h2">{line.slice(3)}</h2>
        if (line.startsWith('### ')) return <h3 key={i} className="prd-h3">{line.slice(4)}</h3>
        if (line.startsWith('- [ ] ')) return <div key={i} className="prd-check"><span className="prd-checkbox">☐</span>{line.slice(6)}</div>
        if (line.startsWith('- **')) {
          const [bold, ...rest] = line.slice(2).split('**:')
          return <div key={i} className="prd-bullet"><span style={{ fontWeight: 700 }}>{bold.replace(/\*\*/g, '')}</span>{rest.length ? `:${rest.join('')}` : ''}</div>
        }
        if (line.startsWith('- ')) return <div key={i} className="prd-bullet">• {line.slice(2)}</div>
        if (/^\d+\./.test(line)) return <div key={i} className="prd-numbered">{line}</div>
        if (line.startsWith('| ') && !line.startsWith('|---')) return <div key={i} className="prd-table-row">{line}</div>
        if (line.startsWith('|---')) return null
        if (line.startsWith('**') && line.endsWith('**')) return <p key={i} className="prd-bold">{line.replace(/\*\*/g, '')}</p>
        if (line === '') return <div key={i} className="prd-gap" />
        return <p key={i} className="prd-p">{line}</p>
      })}
    </div>
  )
}

export default function PRDGenerator() {
  const { addNotification } = useNotification()
  const [form, setForm] = useState(EMPTY)
  const [prd, setPrd] = useState('')
  const [generating, setGenerating] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const handleGenerate = async () => {
    if (!form.title.trim() || !form.problem.trim()) {
      addNotification('Please fill in Feature Title and Problem Statement', 'warning')
      return
    }
    setGenerating(true)
    try {
      const config = getAIConfig()
      let result
      if (config.provider === 'demo') {
        await new Promise(r => setTimeout(r, 1200))
        result = generateDemoPRD(form)
      } else {
        result = await queryAI(buildPrompt(form), {})
      }
      setPrd(result)
      setCollapsed(true)
      addNotification('PRD generated!', 'success')
    } catch (err) {
      addNotification(`Generation failed: ${err.message}`, 'error')
    } finally {
      setGenerating(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(`# PRD: ${form.title}\n\n${prd}`)
    addNotification('Copied to clipboard', 'success')
  }

  const handleDownload = () => {
    const blob = new Blob([`# PRD: ${form.title}\n\n${prd}`], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = Object.assign(document.createElement('a'), { href: url, download: `prd-${form.title.toLowerCase().replace(/\s+/g, '-')}.md` })
    a.click()
    URL.revokeObjectURL(url)
    addNotification('Downloaded as Markdown', 'success')
  }

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI PRD Generator</h1>
          <p className="page-subtitle">Turn a feature idea into a structured Product Requirements Document</p>
        </div>
      </div>

      <div className="prd-layout">
        {/* Brief form */}
        <div className="card prd-form-card">
          <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => setCollapsed(c => !c)}>
            <span className="card-title">Feature Brief</span>
            {collapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </div>
          {!collapsed && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Feature Title *</label>
                <input className="form-input" value={form.title} onChange={set('title')} placeholder="e.g. Offline mobile sync for field inspectors" />
              </div>
              <div className="form-group">
                <label className="form-label">Problem Statement *</label>
                <textarea className="form-input" rows={4} value={form.problem} onChange={set('problem')} placeholder="What user problem does this solve? Be specific about the pain point, who feels it, and what it costs them today." />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Target Users</label>
                  <select className="form-select" value={form.targetUsers} onChange={set('targetUsers')}>
                    {TARGET_USERS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-select" value={form.urgency} onChange={set('urgency')}>
                    {URGENCY.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Success Metrics (hints, one per line)</label>
                <textarea className="form-input" rows={3} value={form.metrics} onChange={set('metrics')} placeholder="e.g. 60% adoption within 30 days&#10;Field inspector session length +25%" />
              </div>
              <div className="form-group">
                <label className="form-label">Constraints / Context</label>
                <input className="form-input" value={form.constraints} onChange={set('constraints')} placeholder="Tech constraints, deadlines, dependencies, budget limits…" />
              </div>
              <button
                className="btn btn-primary"
                onClick={handleGenerate}
                disabled={generating || !form.title.trim() || !form.problem.trim()}
              >
                {generating
                  ? <><RefreshCw size={14} className="spinner" /> Generating PRD…</>
                  : <><FileText size={14} /> Generate PRD</>}
              </button>
            </div>
          )}
        </div>

        {/* Generated output */}
        {prd ? (
          <div className="card prd-output-card">
            <div className="card-header">
              <span className="card-title">PRD: {form.title}</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => { setCollapsed(false); setPrd('') }}><RefreshCw size={12} /> Regenerate</button>
                <button className="btn btn-ghost btn-sm" onClick={handleCopy}><Copy size={12} /> Copy</button>
                <button className="btn btn-secondary btn-sm" onClick={handleDownload}><Download size={12} /> .md</button>
              </div>
            </div>
            <RenderMD text={prd} />
          </div>
        ) : (
          <div className="card prd-empty-card">
            <FileText size={40} style={{ opacity: 0.25, display: 'block', margin: '0 auto 12px' }} />
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Fill in the brief and click <strong>Generate PRD</strong>.
            </div>
            <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Works in Demo mode — connect Groq, Gemini, or Ollama in AI Settings for AI-generated content.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
