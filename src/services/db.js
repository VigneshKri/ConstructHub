// localStorage helpers with constructhub_ prefix
const PREFIX = 'constructhub_'

export const db = {
  get(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
      return true
    } catch { return false }
  },
  remove(key) {
    localStorage.removeItem(PREFIX + key)
  },
  clear() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(PREFIX))
      .forEach(k => localStorage.removeItem(k))
  }
}

// Generic CRUD helpers
export function createRecord(collection, record) {
  const existing = db.get(collection) || []
  const newRecord = { ...record, id: crypto.randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  db.set(collection, [...existing, newRecord])
  return newRecord
}

export function updateRecord(collection, id, updates) {
  const existing = db.get(collection) || []
  const updated = existing.map(r => r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r)
  db.set(collection, updated)
  return updated.find(r => r.id === id)
}

export function deleteRecord(collection, id) {
  const existing = db.get(collection) || []
  db.set(collection, existing.filter(r => r.id !== id))
}

export function getCollection(collection) {
  return db.get(collection) || []
}
