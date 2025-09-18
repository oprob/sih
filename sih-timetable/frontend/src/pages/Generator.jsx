import React from 'react'
import { useData } from '../context/DataContext.jsx'
import SolutionList from '../components/SolutionList.jsx'
import TimetableGrid from '../components/TimetableGrid.jsx'

function normalizeData({ days, periodsPerDay, rooms, subjects, batches, faculty, fixedSlots }) {
  const normRooms = (rooms||[]).map(r => ({ ...r, capacity: Number(r.capacity||0) }))
  const normSubjects = (subjects||[]).map(s => ({ ...s, sessionsPerWeek: Number(s.sessionsPerWeek||0), duration: Number(s.duration||1), roomTypeRequired: s.roomTypeRequired || undefined }))
  const normBatches = (batches||[]).map(b => ({ ...b, size: Number(b.size||0), subjectIds: Array.isArray(b.subjectIds) ? b.subjectIds : String(b.subjectIds||'').split(',').map(x=>x.trim()).filter(Boolean) }))
  const normFaculty = (faculty||[]).map(f => ({ ...f, canTeach: Array.isArray(f.canTeach) ? f.canTeach : String(f.canTeach||'').split(',').map(x=>x.trim()).filter(Boolean), maxPerDay: Number(f.maxPerDay||0), maxPerWeek: Number(f.maxPerWeek||0) }))
  const normFixed = (fixedSlots||[]).map(fs => ({ ...fs, dayIdx: Number(fs.dayIdx||0), periodIdx: Number(fs.periodIdx||0) }))
  return { days, periodsPerDay, rooms: normRooms, subjects: normSubjects, batches: normBatches, faculty: normFaculty, fixedSlots: normFixed }
}

export default function Generator() {
  const { days, periodsPerDay, rooms, subjects, batches, faculty, fixedSlots, generate, solutions } = useData()
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  async function run() {
    setError('')
    setLoading(true)
    try {
      // Temporary normalize by setting context state to normalized values before call
      const n = normalizeData({ days, periodsPerDay, rooms, subjects, batches, faculty, fixedSlots })
      await generate(n)
    } catch (e) {
      setError(e.message || 'Failed to generate')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Generator</h2>
        <button className="bg-blue-600 text-white" onClick={run} disabled={loading}>{loading? 'Generating...' : 'Generate Solutions'}</button>
      </div>
      {error && <div className="bg-red-100 text-red-700 border border-red-200 p-2 rounded">{error}</div>}
      <SolutionList />
      {solutions.length>0 && <TimetableGrid />}
    </div>
  )}
