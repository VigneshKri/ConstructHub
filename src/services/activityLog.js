/**
 * Lightweight client-side activity log.
 * Stores the 100 most recent create/update/delete events in localStorage.
 */

const KEY = 'constructhub_activity_log'
const MAX_ENTRIES = 100

const COLLECTION_LABELS = {
  projects: 'Project',
  budgets: 'Budget item',
  assets: 'Asset',
  risks: 'Risk',
  compliance: 'Compliance record',
  features: 'Feature request',
  roadmap: 'Roadmap initiative',
  goals: 'Goal',
  nps: 'NPS response',
  releases: 'Release',
  stakeholders: 'Stakeholder',
  okr_checkins: 'OKR check-in',
}

export function logActivity(action, collection, label) {
  const entries = getActivities()
  const entry = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    action,   // 'created' | 'updated' | 'deleted'
    collection,
    collectionLabel: COLLECTION_LABELS[collection] || collection,
    label: label || '',
    timestamp: new Date().toISOString(),
  }
  const updated = [entry, ...entries].slice(0, MAX_ENTRIES)
  try {
    localStorage.setItem(KEY, JSON.stringify(updated))
  } catch {
    // quota exceeded — trim and retry
    const trimmed = [entry, ...entries].slice(0, 20)
    localStorage.setItem(KEY, JSON.stringify(trimmed))
  }
}

export function getActivities() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

export function clearActivities() {
  localStorage.removeItem(KEY)
}
