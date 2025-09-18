import React from 'react'
import { useData } from '../context/DataContext.jsx'

export default function SolutionList() {
  const { solutions, selectedIndex, setSelectedIndex, approvedIndex, setApprovedIndex } = useData()
  if (!solutions.length) return <div className="text-gray-500">No solutions yet.</div>
  return (
    <div className="bg-white border rounded p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold">Solutions</h3>
        {approvedIndex!=null && <span className="text-emerald-700 text-sm">Approved: Option {approvedIndex+1}</span>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {solutions.map((s, i) => (
          <div key={i} className={`border rounded p-2 ${i===selectedIndex?'ring-2 ring-blue-500':''}`}>
            <div className="flex items-center justify-between">
              <div className="font-medium">Option {i+1}</div>
              <div className="text-xs text-gray-500">Score: {s.score}</div>
            </div>
            <div className="mt-2 flex gap-2">
              <button className={`flex-1 ${i===selectedIndex?'bg-blue-600 text-white':'bg-gray-200'}`} onClick={() => setSelectedIndex(i)}>Select</button>
              <button className={`flex-1 ${i===approvedIndex?'bg-emerald-600 text-white':'bg-gray-200'}`} onClick={() => setApprovedIndex(i)}>Approve</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

