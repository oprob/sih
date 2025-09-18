import React, { useMemo, useRef } from 'react'
import { useData } from '../context/DataContext.jsx'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'

export default function TimetableGrid() {
  const { days, periodsPerDay, solutions, selectedIndex, batches } = useData()
  const solution = solutions[selectedIndex]
  const [batchId, setBatchId] = React.useState(batches[0]?.id || '')
  React.useEffect(() => {
    if (batches.length && !batches.find(b => b.id === batchId)) setBatchId(batches[0]?.id)
  }, [batches])

  const tableRef = useRef(null)

  const grid = useMemo(() => {
    const g = Array.from({ length: days.length }, () => Array.from({ length: periodsPerDay }, () => null))
    if (!solution) return g
    const forBatch = solution.assignments.filter(a => a.batchId === batchId)
    for (const a of forBatch) {
      // fill start cell, mark duration for display
      g[a.dayIdx][a.periodIdx] = a
      // mark spanned cells with placeholder to avoid duplicate text
      for (let k=1; k < (a.duration||1); k++) {
        const p = a.periodIdx + k
        if (p < periodsPerDay) g[a.dayIdx][p] = { ...a, spanCont: true }
      }
    }
    return g
  }, [solution, days, periodsPerDay, batchId])

  function exportPDF() {
    if (!tableRef.current) return
    html2canvas(tableRef.current).then(canvas => {
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('l', 'pt', 'a4')
      const margin = 20
      const pageWidth = pdf.internal.pageSize.getWidth() - margin*2
      const pageHeight = pdf.internal.pageSize.getHeight() - margin*2
      const imgWidth = pageWidth
      const imgHeight = canvas.height * (imgWidth / canvas.width)
      const y = margin + Math.max(0, (pageHeight - imgHeight)/2)
      pdf.addImage(imgData, 'PNG', margin, y, imgWidth, imgHeight)
      pdf.save(`timetable_${batchId||'all'}.pdf`)
    })
  }

  function exportExcel() {
    const header = ['Day', ...Array.from({ length: periodsPerDay }, (_,i)=>`P${i+1}`)]
    const rows = days.map((dName, di) => {
      const row = [dName]
      for (let p=0; p<periodsPerDay; p++) {
        const a = grid[di][p]
        if (!a) { row.push('') }
        else if (a.spanCont) { row.push('↳') }
        else { row.push(`${a.subjectId}\n${a.facultyId || ''}\n${a.roomId || ''}`) }
      }
      return row
    })
    const ws = XLSX.utils.aoa_to_sheet([header, ...rows])
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Timetable')
    XLSX.writeFile(wb, `timetable_${batchId||'all'}.xlsx`)
  }

  if (!solution) return <div className="text-gray-500">No solution selected.</div>
  return (
    <div className="bg-white border rounded p-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Batch</label>
          <select value={batchId || ''} onChange={e => setBatchId(e.target.value)}>
            {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <div className="space-x-2">
          <button className="bg-emerald-600 text-white" onClick={exportPDF}>Export PDF</button>
          <button className="bg-indigo-600 text-white" onClick={exportExcel}>Export Excel</button>
        </div>
      </div>
      <div ref={tableRef} className="overflow-auto">
        <table className="min-w-full text-sm border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 text-left">Day</th>
              {Array.from({ length: periodsPerDay }, (_,i)=>(
                <th key={i} className="p-2 text-left">P{i+1}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((d, di) => (
              <tr key={d} className="border-t">
                <td className="p-2 font-medium">{d}</td>
                {Array.from({ length: periodsPerDay }, (_,p) => {
                  const a = grid[di][p]
                  return (
                    <td key={p} className="p-2 align-top">
                      {a && !a.spanCont ? (
                        <div>
                          <div className="font-semibold">{a.subjectId}</div>
                          <div className="text-xs text-gray-600">{a.facultyId} · {a.roomId}</div>
                          {a.duration>1 && <div className="text-[10px] text-gray-500">{a.duration} periods</div>}
                        </div>
                      ) : a && a.spanCont ? (
                        <div className="text-xs text-gray-400">↳</div>
                      ) : null}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

