import { createContext, useContext, useState, useCallback } from 'react'
import { db, createRecord, updateRecord, deleteRecord, getCollection } from '../services/db'
import { seedData } from '../services/seedData'
import { logActivity } from '../services/activityLog'

const DataContext = createContext(null)

// Initialize seed data once
seedData()

export function DataProvider({ children }) {
  const [version, setVersion] = useState(0)
  const bump = useCallback(() => setVersion(v => v + 1), [])

  // Generic CRUD
  const create = useCallback((collection, record) => {
    const r = createRecord(collection, record)
    logActivity('created', collection, record.name || record.title || record.category || record.version || '')
    bump()
    return r
  }, [bump])

  const update = useCallback((collection, id, updates) => {
    const r = updateRecord(collection, id, updates)
    logActivity('updated', collection, updates.name || updates.title || updates.category || updates.version || '')
    bump()
    return r
  }, [bump])

  const remove = useCallback((collection, id) => {
    const existing = getCollection(collection).find(r => r.id === id)
    deleteRecord(collection, id)
    logActivity('deleted', collection, existing?.name || existing?.title || existing?.category || existing?.version || '')
    bump()
  }, [bump])

  const getAll = useCallback((collection) => getCollection(collection), [version])

  const getById = useCallback((collection, id) => {
    return getCollection(collection).find(r => r.id === id)
  }, [version])

  return (
    <DataContext.Provider value={{ create, update, remove, getAll, getById, version }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used inside DataProvider')
  return ctx
}
