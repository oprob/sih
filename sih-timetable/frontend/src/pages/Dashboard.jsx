import React from 'react'
import { useData } from '../context/DataContext.jsx'
import EntityForm from '../components/EntityForm.jsx'
import ConstraintPanel from '../components/ConstraintPanel.jsx'

export default function Dashboard({ onNext }) {
  const {
    rooms, setRooms,
    subjects, setSubjects,
    batches, setBatches,
    faculty, setFaculty,
    loadSample
  } = useData()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Dashboard</h2>
        <div className="space-x-2">
          <button className="bg-gray-200" onClick={loadSample}>Load Sample</button>
          <button className="bg-blue-600 text-white" onClick={onNext}>Go to Generator</button>
        </div>
      </div>

      <ConstraintPanel />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <EntityForm
          title="Rooms"
          items={rooms}
          setItems={setRooms}
          fields={[
            { key: 'name', label: 'Name', type: 'text' },
            { key: 'capacity', label: 'Capacity', type: 'number' },
            { key: 'type', label: 'Type', type: 'select', options: [
              { label: 'lecture', value: 'lecture' },
              { label: 'lab', value: 'lab' },
            ]}
          ]}
        />

        <EntityForm
          title="Subjects"
          items={subjects}
          setItems={setSubjects}
          fields={[
            { key: 'name', label: 'Name', type: 'text' },
            { key: 'sessionsPerWeek', label: 'Sessions/Week', type: 'number' },
            { key: 'duration', label: 'Duration (periods)', type: 'number' },
            { key: 'roomTypeRequired', label: 'Room Type Req', type: 'select', options: [
              { label: '(none)', value: '' },
              { label: 'lecture', value: 'lecture' },
              { label: 'lab', value: 'lab' },
            ]}
          ]}
        />

        <EntityForm
          title="Batches"
          items={batches}
          setItems={setBatches}
          fields={[
            { key: 'name', label: 'Name', type: 'text' },
            { key: 'size', label: 'Size', type: 'number' },
            // For subjectIds we keep a simple comma separated input for prototype simplicity
            { key: 'subjectIds', label: 'Subject IDs (comma-separated)', type: 'text' },
          ]}
        />

        <EntityForm
          title="Faculty"
          items={faculty}
          setItems={setFaculty}
          fields={[
            { key: 'name', label: 'Name', type: 'text' },
            { key: 'canTeach', label: 'Can Teach (subject IDs CSV)', type: 'text' },
            { key: 'maxPerDay', label: 'Max/Day', type: 'number' },
            { key: 'maxPerWeek', label: 'Max/Week', type: 'number' },
          ]}
        />
      </div>

      <p className="text-xs text-gray-500">Note: For prototype speed, batch.subjectIds and faculty.canTeach accept comma-separated IDs in the editor above. The solver expects arrays; conversion happens automatically in the Generator page.</p>
    </div>
  )
}

