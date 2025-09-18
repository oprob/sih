import React from 'react'

// Generic table-based editor for arrays of entities
// fields: [{ key, label, type: 'text'|'number'|'select', options? }]
export default function EntityForm({ title, items, setItems, fields }) {
  const empty = Object.fromEntries(fields.map(f => [f.key, f.type==='number'? 0 : (f.type==='select'? (f.options?.[0]?.value ?? '') : '')]))
  function add() {
    setItems([...(items||[]), { id: crypto.randomUUID().slice(0,8), ...empty }])
  }
  function update(idx, key, value) {
    const arr = [...items]
    arr[idx] = { ...arr[idx], [key]: fields.find(f=>f.key===key)?.type==='number' ? Number(value) : value }
    setItems(arr)
  }
  function remove(idx) {
    const arr = items.slice()
    arr.splice(idx,1)
    setItems(arr)
  }
  return (
    <div className="bg-white rounded border p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold">{title}</h3>
        <button className="bg-green-600 text-white" onClick={add}>Add</button>
      </div>
      <div className="overflow-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="text-left p-2">id</th>
              {fields.map(f => <th className="text-left p-2" key={f.key}>{f.label}</th>)}
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(items||[]).map((item, idx) => (
              <tr key={item.id} className="border-t">
                <td className="p-2 font-mono text-xs">{item.id}</td>
                {fields.map(f => (
                  <td className="p-2" key={f.key}>
                    {f.type === 'select' ? (
                      <select value={item[f.key] ?? ''} onChange={e => update(idx, f.key, e.target.value)}>
                        {(f.options||[]).map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                      </select>
                    ) : (
                      <input type={f.type} value={item[f.key] ?? ''} onChange={e => update(idx, f.key, e.target.value)} />
                    )}
                  </td>
                ))}
                <td className="p-2 text-right">
                  <button className="bg-red-500 text-white" onClick={() => remove(idx)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

