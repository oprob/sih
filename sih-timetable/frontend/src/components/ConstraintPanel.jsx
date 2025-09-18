import React from 'react'
import { useData } from '../context/DataContext.jsx'

export default function ConstraintPanel() {
  const {
    days, setDays,
    periodsPerDay, setPeriodsPerDay,
    fixedSlots, setFixedSlots,
    subjects, batches, rooms, faculty
  } = useData()

  function setDaysFromText(text) {
    const arr = text.split(',').map(s => s.trim()).filter(Boolean)
    setDays(arr)
  }
  function addFixed() {
    setFixedSlots([...(fixedSlots||[]), { dayIdx: 0, periodIdx: 0, subjectId: subjects[0]?.id || '', batchId: batches[0]?.id || '', roomId: '', facultyId: '' }])
  }
  function updateFixed(idx, key, value) {
    const arr = [...fixedSlots]
    const val = (key==='dayIdx'||key==='periodIdx') ? Number(value) : value
    arr[idx] = { ...arr[idx], [key]: val }
    setFixedSlots(arr)
  }
  function removeFixed(idx) {
    const arr = [...fixedSlots]
    arr.splice(idx,1)
    setFixedSlots(arr)
  }
  return (
    <div className="bg-white border rounded p-3 space-y-3">
      <h3 className="font-semibold">Constraints & Basics</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm text-gray-600">Days (comma-separated)</label>
          <textarea rows={2} value={days.join(', ')} onChange={e => setDaysFromText(e.target.value)} className="w-full"></textarea>
        </div>
        <div>
          <label className="block text-sm text-gray-600">Periods per day</label>
          <input type="number" value={periodsPerDay} onChange={e => setPeriodsPerDay(Number(e.target.value))} />
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between">
          <h4 className="font-medium">Fixed Slots</h4>
          <button className="bg-green-600 text-white" onClick={addFixed}>Add Fixed Slot</button>
        </div>
        <div className="overflow-auto mt-2">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 text-left">DayIdx</th>
                <th className="p-2 text-left">PeriodIdx</th>
                <th className="p-2 text-left">Subject</th>
                <th className="p-2 text-left">Batch</th>
                <th className="p-2 text-left">Room (opt)</th>
                <th className="p-2 text-left">Faculty (opt)</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(fixedSlots||[]).map((f, idx) => (
                <tr className="border-t" key={idx}>
                  <td className="p-2"><input type="number" value={f.dayIdx ?? 0} onChange={e => updateFixed(idx,'dayIdx', e.target.value)} /></td>
                  <td className="p-2"><input type="number" value={f.periodIdx ?? 0} onChange={e => updateFixed(idx,'periodIdx', e.target.value)} /></td>
                  <td className="p-2">
                    <select value={f.subjectId || ''} onChange={e => updateFixed(idx,'subjectId', e.target.value)}>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <select value={f.batchId || ''} onChange={e => updateFixed(idx,'batchId', e.target.value)}>
                      {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <select value={f.roomId || ''} onChange={e => updateFixed(idx,'roomId', e.target.value)}>
                      <option value="">(none)</option>
                      {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <select value={f.facultyId || ''} onChange={e => updateFixed(idx,'facultyId', e.target.value)}>
                      <option value="">(none)</option>
                      {faculty.map(fa => <option key={fa.id} value={fa.id}>{fa.name}</option>)}
                    </select>
                  </td>
                  <td className="p-2 text-right"><button className="bg-red-500 text-white" onClick={() => removeFixed(idx)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

