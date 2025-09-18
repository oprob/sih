// Sample dataset for quick testing and demo
const sample = {
  days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  periodsPerDay: 6,
  rooms: [
    { id: 'R1', name: 'Room 101', capacity: 60, type: 'lecture' },
    { id: 'R2', name: 'Room 102', capacity: 50, type: 'lecture' },
    { id: 'L1', name: 'Lab A', capacity: 60, type: 'lab' }
  ],
  subjects: [
    { id: 'S1', name: 'Math', sessionsPerWeek: 3, duration: 1, roomTypeRequired: 'lecture' },
    { id: 'S2', name: 'Physics', sessionsPerWeek: 2, duration: 1, roomTypeRequired: 'lecture' },
    { id: 'S3', name: 'Programming Lab', sessionsPerWeek: 2, duration: 2, roomTypeRequired: 'lab' }
  ],
  batches: [
    { id: 'B1', name: 'CSE-1', size: 55, subjectIds: ['S1','S2','S3'] },
    { id: 'B2', name: 'CSE-2', size: 45, subjectIds: ['S1','S2','S3'] }
  ],
  faculty: [
    { id: 'F1', name: 'Dr. Rao', canTeach: ['S1'], maxPerDay: 3, maxPerWeek: 10 },
    { id: 'F2', name: 'Dr. Mehta', canTeach: ['S2'], maxPerDay: 3, maxPerWeek: 8 },
    // Lab faculty needs enough weekly capacity: 2 batches * (2 sessions/week) * (2 periods each) = 8 periods
    { id: 'F3', name: 'Ms. Roy', canTeach: ['S3'], maxPerDay: 3, maxPerWeek: 10 },
    { id: 'F4', name: 'Mr. Das', canTeach: ['S1','S2'], maxPerDay: 3, maxPerWeek: 8 }
  ],
  fixedSlots: [
    // Example: Fixed Math for B1 on Monday 1st period with Dr. Rao in Room 101
    { dayIdx: 0, periodIdx: 0, subjectId: 'S1', batchId: 'B1', roomId: 'R1', facultyId: 'F1' }
  ]
};

export default sample;
