// AI Service — multi-provider: Ollama, Groq, Gemini, WebLLM, Demo
import { db } from './db'

export function getAIConfig() {
  return db.get('ai_config') || {
    provider: 'demo',
    groqApiKey: '',
    geminiApiKey: '',
    ollamaUrl: 'http://localhost:11434',
    ollamaModel: 'llama3',
    groqModel: 'llama-3.1-8b-instant',
    geminiModel: 'gemini-2.0-flash',
    webllmModel: 'Llama-3.2-1B-Instruct-q4f32_1-MLC',
  }
}

export function saveAIConfig(config) {
  db.set('ai_config', config)
}

export async function fetchOllamaModels(baseUrl = 'http://localhost:11434') {
  // Use Vite dev proxy to avoid browser CORS when Ollama is on a different port
  const tagsUrl = import.meta.env.DEV
    ? '/api/ollama/api/tags'
    : `${baseUrl}/api/tags`
  const res = await fetch(tagsUrl, { signal: AbortSignal.timeout(5000) })
  if (!res.ok) throw new Error(`Ollama unreachable (HTTP ${res.status})`)
  const data = await res.json()
  return (data.models || []).map(m => m.name)
}

async function tryOllama(prompt, config) {
  // Use Vite dev proxy to avoid browser CORS
  const url = import.meta.env.DEV
    ? '/api/ollama/api/generate'
    : `${config.ollamaUrl}/api/generate`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: config.ollamaModel || 'llama3', prompt, stream: false }),
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`)
  const data = await res.json()
  return data.response
}

async function tryGroq(prompt, config) {
  if (!config.groqApiKey) throw new Error('No Groq API key')
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.groqApiKey}`,
    },
    body: JSON.stringify({
      model: config.groqModel || 'mixtral-8x7b-32768',
      messages: [
        { role: 'system', content: 'You are a helpful construction project management assistant. Be concise and practical.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 1024,
    }),
    signal: AbortSignal.timeout(20000),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Groq HTTP ${res.status}`)
  }
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}

async function tryGemini(prompt, config) {
  if (!config.geminiApiKey) throw new Error('No Gemini API key')
  const model = config.geminiModel || 'gemini-2.0-flash'
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.geminiApiKey}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: 1024 },
    }),
    signal: AbortSignal.timeout(20000),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Gemini HTTP ${res.status}`)
  }
  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

function buildContext(data) {
  const projects = (data.projects || []).slice(0, 5)
  const budgets = (data.budgets || []).slice(0, 5)
  const risks = (data.risks || []).slice(0, 5)
  const assets = (data.assets || []).slice(0, 5)
  const compliance = (data.compliance || []).slice(0, 5)
  return JSON.stringify({ projects, budgets, risks, assets, compliance }, null, 2)
}

export async function queryAI(userQuery, contextData = {}) {
  const config = getAIConfig()
  const context = buildContext(contextData)
  const prompt = `You are a construction project management AI assistant. Analyze the following project data and answer the user's question.\n\nPROJECT DATA:\n${context}\n\nUSER QUESTION: ${userQuery}\n\nProvide a clear, actionable answer based on the data. Use bullet points where helpful.`

  const provider = config.provider || 'groq'

  if (provider === 'ollama') {
    return tryOllama(prompt, config)
  }
  if (provider === 'groq') {
    return tryGroq(prompt, config)
  }
  if (provider === 'gemini') {
    return tryGemini(prompt, config)
  }
  if (provider === 'webllm') {
    const { queryWebLLM } = await import('./webLLMService')
    return queryWebLLM(prompt)
  }

  // Demo mode
  return generateDemoResponse(userQuery, contextData)
}

// ─── Demo Mode: Intent classification + rule-based predictions ───────────────

const INTENT_VOCAB = {
  budget:     ['budget', 'cost', 'spend', 'spending', 'allocated', 'overrun', 'financial', 'money', 'expense', 'variance', 'burn'],
  risk:       ['risk', 'risks', 'hazard', 'threat', 'severity', 'danger', 'issue', 'mitigation', 'critical', 'concern'],
  project:    ['project', 'projects', 'progress', 'schedule', 'timeline', 'milestone', 'status', 'delivery', 'deadline', 'behind', 'hold'],
  asset:      ['asset', 'assets', 'equipment', 'maintenance', 'tools', 'machinery', 'inventory', 'idle'],
  compliance: ['compliance', 'permit', 'license', 'expiry', 'regulation', 'inspection', 'certificate', 'expire', 'legal'],
  summary:    ['summary', 'overview', 'health', 'executive', 'portfolio', 'report', 'all', 'everything', 'overall', 'general'],
}

function classifyIntent(query) {
  const tokens = query.toLowerCase().match(/\b\w+\b/g) || []
  const scores = {}
  for (const [intent, keywords] of Object.entries(INTENT_VOCAB)) {
    scores[intent] = tokens.reduce((acc, token) =>
      acc + keywords.filter(k => token.includes(k) || k.includes(token)).length, 0)
  }
  const top = Object.entries(scores).sort(([, a], [, b]) => b - a)
  return top[0][1] > 0 ? top[0][0] : 'summary'
}

function severityWeight(s) { return s === 'high' ? 3 : s === 'medium' ? 2 : 1 }
function statusMultiplier(s) { return s === 'open' ? 1.0 : s === 'mitigating' ? 0.5 : 0.1 }
function fmt(n) { return (n || 0).toLocaleString(undefined, { maximumFractionDigits: 0 }) }

function demoBudgetAnalysis(data) {
  const budgets = data.budgets || []
  if (!budgets.length) return '_No budget data available._'

  const totalAllocated = budgets.reduce((s, b) => s + (b.allocated || 0), 0)
  const totalSpent = budgets.reduce((s, b) => s + (b.spent || 0), 0)
  const utilPct = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0
  const over = budgets.filter(b => (b.spent || 0) > (b.allocated || 0))
  const atRisk = budgets.filter(b => !over.includes(b) && (b.allocated || 0) > 0 && (b.spent / b.allocated) > 0.8)
  const remaining = totalAllocated - totalSpent

  // Linear burn-rate extrapolation over an assumed 6-month elapsed period
  const monthsElapsed = 6
  const burnRate = totalSpent / monthsElapsed
  const monthsLeft = burnRate > 0 ? remaining / burnRate : Infinity
  const predictedOverrun = monthsLeft < 6

  const lines = [
    `**Budget Analysis** _(Demo — Rule-based Prediction)_\n`,
    `**Current Status**`,
    `- Total allocated: $${fmt(totalAllocated)}`,
    `- Total spent:     $${fmt(totalSpent)}`,
    `- Utilization:     ${utilPct.toFixed(1)}%`,
    `- Remaining:       $${fmt(remaining)}`,
    ``,
    `**Predictive Insight**`,
    `- Estimated monthly burn rate: $${fmt(burnRate)}`,
    `- Budget projected to last: ~${monthsLeft === Infinity ? '12+' : monthsLeft.toFixed(1)} more months`,
    predictedOverrun
      ? `- ⚠️ **Overrun risk detected** — at current burn rate budget may be exhausted before project completion`
      : `- ✅ Budget trajectory is healthy at current spend rate`,
    utilPct > 90 ? `- 🔴 Critical utilization (${utilPct.toFixed(0)}%) — immediate budget review recommended` : '',
    ``,
    over.length
      ? `**Over-budget Categories (${over.length})**\n${over.map(b => `- ${b.category}: $${fmt(b.spent)} spent of $${fmt(b.allocated)} (+$${fmt(b.spent - b.allocated)})`).join('\n')}`
      : `**No over-budget categories** ✅`,
    atRisk.length
      ? `\n**At-risk (>80% used)**\n${atRisk.map(b => `- ${b.category}: ${((b.spent / b.allocated) * 100).toFixed(0)}% used`).join('\n')}`
      : '',
    `\n⚠️ _Connect a real AI provider in Settings for deeper analysis._`,
  ]
  return lines.filter(Boolean).join('\n')
}

function demoRiskAnalysis(data) {
  const risks = data.risks || []
  if (!risks.length) return '_No risk data available._'

  const open = risks.filter(r => r.status === 'open')
  const high = risks.filter(r => r.severity === 'high')
  const openHigh = risks.filter(r => r.severity === 'high' && r.status === 'open')

  // Weighted exposure score: severity × status multiplier
  const riskScore = risks.reduce((s, r) => s + severityWeight(r.severity) * statusMultiplier(r.status), 0)
  const maxScore = risks.length * 3
  const exposurePct = maxScore > 0 ? (riskScore / maxScore) * 100 : 0
  const delayIcon = exposurePct > 60 ? '🔴' : exposurePct > 35 ? '🟡' : '🟢'
  const delayLabel = exposurePct > 60 ? 'High' : exposurePct > 35 ? 'Moderate' : 'Low'

  const lines = [
    `**Risk Analysis** _(Demo — Rule-based Prediction)_\n`,
    `**Current Status**`,
    `- Total risks: ${risks.length}  (${open.length} open · ${risks.filter(r => r.status === 'resolved').length} resolved)`,
    `- High: ${high.length} · Medium: ${risks.filter(r => r.severity === 'medium').length} · Low: ${risks.filter(r => r.severity === 'low').length}`,
    `- Weighted exposure: ${riskScore.toFixed(1)} / ${maxScore} (${exposurePct.toFixed(0)}%)`,
    ``,
    `**Predictive Insight**`,
    `- ${delayIcon} Project delay likelihood: **${delayLabel}**`,
    openHigh.length > 0
      ? `- ⚠️ ${openHigh.length} unresolved high-severity risk${openHigh.length > 1 ? 's' : ''} require immediate action`
      : `- ✅ No unresolved high-severity risks`,
    exposurePct > 60
      ? `- 🔴 Exposure above 60% — recommend escalating to project steering committee`
      : exposurePct > 35
      ? `- 🟡 Moderate exposure — review mitigation plans weekly`
      : `- 🟢 Risk exposure within acceptable range`,
    openHigh.length
      ? `\n**Immediate Actions Required**\n${openHigh.slice(0, 5).map(r => `- ${r.title}: ${r.mitigation || 'No mitigation plan recorded'}`).join('\n')}`
      : '',
    `\n⚠️ _Connect a real AI provider in Settings for deeper analysis._`,
  ]
  return lines.filter(Boolean).join('\n')
}

function demoProjectAnalysis(data) {
  const projects = data.projects || []
  const budgets = data.budgets || []
  if (!projects.length) return '_No project data available._'

  const active = projects.filter(p => p.status === 'in_progress')
  const onHold = projects.filter(p => p.status === 'on_hold')
  const planning = projects.filter(p => p.status === 'planning')
  const completed = projects.filter(p => p.status === 'completed')
  const overBudgetCount = budgets.filter(b => (b.spent || 0) > (b.allocated || 0)).length
  const totalBudget = projects.reduce((s, p) => s + (p.budget || 0), 0)

  // Portfolio health score — deduct for on-hold projects and over-budget lines
  const healthScore = Math.max(0, 100
    - (onHold.length / Math.max(projects.length, 1)) * 30
    - (overBudgetCount / Math.max(budgets.length, 1)) * 30
    - (planning.length / Math.max(projects.length, 1)) * 10)
  const healthIcon = healthScore > 75 ? '🟢' : healthScore > 50 ? '🟡' : '🔴'
  const healthLabel = healthScore > 75 ? 'Healthy' : healthScore > 50 ? 'At Risk' : 'Critical'

  const lines = [
    `**Project Portfolio Analysis** _(Demo — Rule-based Prediction)_\n`,
    `**Current Status**`,
    `- Total projects: ${projects.length}`,
    `- In Progress: ${active.length} · Planning: ${planning.length} · Completed: ${completed.length} · On Hold: ${onHold.length}`,
    `- Portfolio budget: $${fmt(totalBudget)}`,
    ``,
    `**Portfolio Health Score: ${healthScore.toFixed(0)}/100 ${healthIcon} ${healthLabel}**`,
    ``,
    `**Predictive Insight**`,
    onHold.length > 0
      ? `- ⚠️ ${onHold.length} project${onHold.length > 1 ? 's' : ''} on hold — review blockers to restore delivery cadence`
      : `- ✅ No projects currently blocked`,
    overBudgetCount > 0
      ? `- 🔴 ${overBudgetCount} budget line${overBudgetCount > 1 ? 's' : ''} over budget — scope reduction or reallocation may be needed`
      : `- ✅ All budget lines within allocation`,
    active.length === 0
      ? `- ⚠️ No actively progressing projects — verify pipeline`
      : `- ✅ ${active.length} project${active.length > 1 ? 's' : ''} actively progressing`,
    onHold.length > 0
      ? `\n**On-hold Projects**\n${onHold.map(p => `- ${p.name}: ${p.description || 'No description'}`).join('\n')}`
      : '',
    `\n⚠️ _Connect a real AI provider in Settings for deeper analysis._`,
  ]
  return lines.filter(Boolean).join('\n')
}

function demoAssetAnalysis(data) {
  const assets = data.assets || []
  if (!assets.length) return '_No asset data available._'

  const inUse = assets.filter(a => a.status === 'in_use')
  const maintenance = assets.filter(a => a.status === 'maintenance')
  const idle = assets.filter(a => a.status === 'idle')
  const utilizationPct = (inUse.length / assets.length) * 100
  const maintenancePct = (maintenance.length / assets.length) * 100
  const downtimeRisk = maintenancePct > 20 ? 'High' : maintenancePct > 10 ? 'Moderate' : 'Low'
  const downtimeIcon = maintenancePct > 20 ? '🔴' : maintenancePct > 10 ? '🟡' : '🟢'

  const lines = [
    `**Asset Management Analysis** _(Demo — Rule-based Prediction)_\n`,
    `**Current Status**`,
    `- Total assets: ${assets.length}`,
    `- In use: ${inUse.length} (${utilizationPct.toFixed(0)}% utilization)`,
    `- In maintenance: ${maintenance.length} (${maintenancePct.toFixed(0)}%)`,
    `- Idle: ${idle.length}`,
    ``,
    `**Predictive Insight**`,
    `- ${downtimeIcon} Operational downtime risk: **${downtimeRisk}** (${maintenancePct.toFixed(0)}% of fleet unavailable)`,
    maintenancePct > 20
      ? `- ⚠️ High maintenance load may delay active projects — consider renting supplementary equipment`
      : `- ✅ Maintenance load is within normal range`,
    idle.length > assets.length * 0.3
      ? `- 💡 ${idle.length} idle assets (${((idle.length / assets.length) * 100).toFixed(0)}%) — consider redistribution or disposal to reduce holding costs`
      : '',
    maintenance.length
      ? `\n**Assets Under Maintenance**\n${maintenance.slice(0, 5).map(a => `- ${a.name} (${a.category || 'Uncategorized'})`).join('\n')}`
      : '',
    `\n⚠️ _Connect a real AI provider in Settings for deeper analysis._`,
  ]
  return lines.filter(Boolean).join('\n')
}

function demoComplianceAnalysis(data) {
  const compliance = data.compliance || []
  if (!compliance.length) return '_No compliance data available._'

  const now = new Date()
  const tag = (c) => {
    if (!c.expiryDate) return 'no-date'
    const d = (new Date(c.expiryDate) - now) / (1000 * 60 * 60 * 24)
    if (d < 0) return 'expired'
    if (d < 30) return 'critical'
    if (d < 60) return 'warning'
    return 'ok'
  }
  const expired  = compliance.filter(c => tag(c) === 'expired')
  const critical = compliance.filter(c => tag(c) === 'critical')
  const warning  = compliance.filter(c => tag(c) === 'warning')
  const ok       = compliance.filter(c => tag(c) === 'ok')

  const lines = [
    `**Compliance Analysis** _(Demo — Rule-based Prediction)_\n`,
    `**Current Status**`,
    `- Total items: ${compliance.length}`,
    `- ✅ Current (60+ days):        ${ok.length}`,
    `- 🟡 Expiring soon (30–60 days): ${warning.length}`,
    `- 🔴 Critical (< 30 days):      ${critical.length}`,
    `- ⛔ Expired:                    ${expired.length}`,
    ``,
    `**Predictive Insight**`,
    expired.length > 0
      ? `- ⛔ **${expired.length} item${expired.length > 1 ? 's' : ''} already expired** — immediate renewal required to avoid regulatory penalties`
      : `- ✅ No expired compliance items`,
    critical.length > 0
      ? `- 🔴 ${critical.length} item${critical.length > 1 ? 's' : ''} expiring within 30 days — initiate renewal process now`
      : `- ✅ No items in critical expiry window`,
    warning.length > 0
      ? `- 🟡 ${warning.length} item${warning.length > 1 ? 's' : ''} expiring in 30–60 days — schedule renewal review`
      : '',
    expired.length || critical.length
      ? `\n**Urgent Items**\n${[...expired, ...critical].slice(0, 5).map(c => {
          const days = c.expiryDate ? Math.round((new Date(c.expiryDate) - now) / (1000 * 60 * 60 * 24)) : null
          return `- ${c.title}: ${days === null ? 'No date' : days < 0 ? `Expired ${Math.abs(days)} days ago` : `Expires in ${days} days`}`
        }).join('\n')}`
      : '',
    `\n⚠️ _Connect a real AI provider in Settings for deeper analysis._`,
  ]
  return lines.filter(Boolean).join('\n')
}

function demoExecutiveSummary(data) {
  const projects   = data.projects   || []
  const budgets    = data.budgets    || []
  const risks      = data.risks      || []
  const assets     = data.assets     || []
  const compliance = data.compliance || []
  const now = new Date()

  const totalAlloc = budgets.reduce((s, b) => s + (b.allocated || 0), 0)
  const totalSpent = budgets.reduce((s, b) => s + (b.spent || 0), 0)
  const overBudget = budgets.filter(b => (b.spent || 0) > (b.allocated || 0)).length
  const budgetUtil = totalAlloc > 0 ? totalSpent / totalAlloc : 0
  const budgetScore = Math.max(0, 100 - overBudget * 20 - (budgetUtil > 0.9 ? 20 : budgetUtil > 0.75 ? 10 : 0))

  const openHighRisks = risks.filter(r => r.severity === 'high' && r.status === 'open').length
  const riskScore = Math.max(0, 100 - openHighRisks * 15 - risks.filter(r => r.status === 'open').length * 5)

  const onHold = projects.filter(p => p.status === 'on_hold').length
  const projectScore = Math.max(0, 100 - onHold * 15)

  const expiredCompliance = compliance.filter(c => c.expiryDate && new Date(c.expiryDate) < now).length
  const criticalCompliance = compliance.filter(c => {
    if (!c.expiryDate) return false
    const d = (new Date(c.expiryDate) - now) / (1000 * 60 * 60 * 24)
    return d >= 0 && d < 30
  }).length
  const complianceScore = Math.max(0, 100 - expiredCompliance * 25 - criticalCompliance * 10)

  const overall = Math.round((budgetScore + riskScore + projectScore + complianceScore) / 4)
  const overallIcon = overall > 75 ? '🟢' : overall > 50 ? '🟡' : '🔴'
  const overallLabel = overall > 75 ? 'Healthy' : overall > 50 ? 'At Risk' : 'Critical'
  const scoreLabel = (s) => s > 75 ? '🟢 Healthy' : s > 50 ? '🟡 At Risk' : '🔴 Critical'

  const recs = []
  if (overBudget > 0) recs.push(`Review ${overBudget} over-budget categor${overBudget > 1 ? 'ies' : 'y'} and consider reallocation`)
  if (openHighRisks > 0) recs.push(`Escalate ${openHighRisks} high-severity open risk${openHighRisks > 1 ? 's' : ''} to stakeholders`)
  if (onHold > 0) recs.push(`Unblock ${onHold} on-hold project${onHold > 1 ? 's' : ''} to restore delivery pace`)
  if (expiredCompliance > 0) recs.push(`Renew ${expiredCompliance} expired compliance item${expiredCompliance > 1 ? 's' : ''} immediately`)
  if (criticalCompliance > 0) recs.push(`Initiate renewal for ${criticalCompliance} item${criticalCompliance > 1 ? 's' : ''} expiring within 30 days`)
  if (recs.length === 0) recs.push('Portfolio is in good standing — maintain current cadence')

  const lines = [
    `**Executive Portfolio Summary** _(Demo — Rule-based Prediction)_\n`,
    `## Overall Health: ${overall}/100 ${overallIcon} ${overallLabel}\n`,
    `| Domain | Score | Status |`,
    `|---|---|---|`,
    `| Budget     | ${budgetScore}/100     | ${scoreLabel(budgetScore)} |`,
    `| Risk       | ${riskScore}/100       | ${scoreLabel(riskScore)} |`,
    `| Projects   | ${projectScore}/100    | ${scoreLabel(projectScore)} |`,
    `| Compliance | ${complianceScore}/100 | ${scoreLabel(complianceScore)} |`,
    ``,
    `**Top Recommendations**`,
    ...recs.map((r, i) => `${i + 1}. ${r}`),
    `\n⚠️ _Connect a real AI provider in Settings for deeper analysis._`,
  ]
  return lines.join('\n')
}

function generateDemoResponse(query, data) {
  const intent = classifyIntent(query)
  switch (intent) {
    case 'budget':     return demoBudgetAnalysis(data)
    case 'risk':       return demoRiskAnalysis(data)
    case 'project':    return demoProjectAnalysis(data)
    case 'asset':      return demoAssetAnalysis(data)
    case 'compliance': return demoComplianceAnalysis(data)
    default:           return demoExecutiveSummary(data)
  }
}
