import React, { createContext, useContext, useState } from 'react'

const DataCtx = createContext(null)

export function DataProvider({ children }) {
  const [role, setRole] = useState(null) // 'admin' | 'faculty'

  const [days, setDays] = useState(["Mon","Tue","Wed","Thu","Fri"]) 
  const [periodsPerDay, setPeriodsPerDay] = useState(6)
  const [rooms, setRooms] = useState([])
  const [subjects, setSubjects] = useState([])
  const [batches, setBatches] = useState([])
  const [faculty, setFaculty] = useState([])
  const [fixedSlots, setFixedSlots] = useState([])

  const [solutions, setSolutions] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [approvedIndex, setApprovedIndex] = useState(null)

  const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000'

  async function loadSample() {
    const res = await fetch(`${backendUrl}/api/sample`)
    const response = await res.json()
    const data = response.data || response
    setDays(data.days || [])
    setPeriodsPerDay(data.periodsPerDay || 6)
    setRooms(data.rooms || [])
    setSubjects(data.subjects || [])
    setBatches(data.batches || [])
    setFaculty(data.faculty || [])
    setFixedSlots(data.fixedSlots || [])
  }

  async function generate(payloadOverride) {
    const payload = payloadOverride || { days, periodsPerDay, rooms, subjects, batches, faculty, fixedSlots }
    const res = await fetch(`${backendUrl}/api/solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(err.error || err.details || 'Failed to solve')
    }
    const data = await res.json()
    setSolutions(data.data?.solutions || data.solutions || [])
    setSelectedIndex(0)
  }

  const value = {
    // auth/role
    role, setRole,
    // data model
    days, setDays,
    periodsPerDay, setPeriodsPerDay,
    rooms, setRooms,
    subjects, setSubjects,
    batches, setBatches,
    faculty, setFaculty,
    fixedSlots, setFixedSlots,
    // solver
    solutions, setSolutions,
    selectedIndex, setSelectedIndex,
    approvedIndex, setApprovedIndex,
    // actions
    loadSample, generate,
  }

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>
}

export function useData() {
  const ctx = useContext(DataCtx)
  if (!ctx) throw new Error('useData must be used inside DataProvider')
  return ctx
}
