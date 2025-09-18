// Simple heuristic/backtracking scheduler

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function keyDay(dayIdx) { return `d${dayIdx}`; }

function buildInitialState(data) {
  const { days, periodsPerDay } = data;
  const occupancy = {
    rooms: {}, // occupancy.rooms[dayIdx][periodIdx] = Set(roomId)
    faculty: {}, // occupancy.faculty[dayIdx][periodIdx] = Set(facultyId)
    batch: {}, // occupancy.batch[dayIdx][periodIdx] = Set(batchId)
  };
  for (let d = 0; d < days.length; d++) {
    occupancy.rooms[d] = {};
    occupancy.faculty[d] = {};
    occupancy.batch[d] = {};
    for (let p = 0; p < periodsPerDay; p++) {
      occupancy.rooms[d][p] = new Set();
      occupancy.faculty[d][p] = new Set();
      occupancy.batch[d][p] = new Set();
    }
  }
  const facWeekCount = {}; // total assigned periods per week
  const facDayCount = {}; // facDayCount[facId][dayIdx]
  const byId = {
    room: Object.fromEntries(data.rooms.map(r => [r.id, r])),
    subject: Object.fromEntries(data.subjects.map(s => [s.id, s])),
    batch: Object.fromEntries(data.batches.map(b => [b.id, b])),
    faculty: Object.fromEntries(data.faculty.map(f => [f.id, f]))
  };
  for (const f of data.faculty) {
    facWeekCount[f.id] = 0;
    facDayCount[f.id] = {};
    for (let d = 0; d < data.days.length; d++) facDayCount[f.id][d] = 0;
  }
  return { occupancy, facWeekCount, facDayCount, byId };
}

function placeFixedSlots(data, state, assignments) {
  const { fixedSlots = [], periodsPerDay } = data;
  for (const fs of fixedSlots) {
    const subj = state.byId.subject[fs.subjectId];
    if (!subj) return { ok: false, reason: 'Invalid subject in fixedSlots' };
    const duration = Math.max(1, subj.duration || 1);
    if (fs.periodIdx + duration > periodsPerDay) {
      return { ok: false, reason: 'Fixed slot out of bounds' };
    }
    // pick faculty
    const facultyId = fs.facultyId;
    const roomId = fs.roomId;
    const batchId = fs.batchId;
    // validate constraints
    for (let k = 0; k < duration; k++) {
      const p = fs.periodIdx + k;
      if (state.occupancy.batch[fs.dayIdx][p].has(batchId)) return { ok: false, reason: 'Batch clash (fixed)' };
      if (facultyId && state.occupancy.faculty[fs.dayIdx][p].has(facultyId)) return { ok: false, reason: 'Faculty clash (fixed)' };
      if (roomId && state.occupancy.rooms[fs.dayIdx][p].has(roomId)) return { ok: false, reason: 'Room clash (fixed)' };
    }
    // check room type if provided
    if (roomId) {
      const room = state.byId.room[roomId];
      if (!room) return { ok: false, reason: 'Invalid room in fixedSlots' };
      if (subj.roomTypeRequired && room.type !== subj.roomTypeRequired) return { ok: false, reason: 'Room type mismatch (fixed)' };
    }
    // check faculty can teach
    if (facultyId) {
      const fac = state.byId.faculty[facultyId];
      if (!fac) return { ok: false, reason: 'Invalid faculty in fixedSlots' };
      if (!fac.canTeach.includes(subj.id)) return { ok: false, reason: 'Faculty cannot teach subject (fixed)' };
    }
    // apply
    for (let k = 0; k < duration; k++) {
      const p = fs.periodIdx + k;
      state.occupancy.batch[fs.dayIdx][p].add(batchId);
      if (facultyId) state.occupancy.faculty[fs.dayIdx][p].add(facultyId);
      if (roomId) state.occupancy.rooms[fs.dayIdx][p].add(roomId);
    }
    if (facultyId) {
      state.facWeekCount[facultyId] += duration;
      state.facDayCount[facultyId][fs.dayIdx] += duration;
    }
    assignments.push({
      dayIdx: fs.dayIdx,
      periodIdx: fs.periodIdx,
      duration,
      subjectId: fs.subjectId,
      batchId,
      roomId: roomId || null,
      facultyId: facultyId || null,
      fixed: true
    });
  }
  return { ok: true };
}

function buildTasks(data) {
  const tasks = [];
  // Count fixed sessions per (batch,subject)
  const fixedCount = {};
  for (const fs of (data.fixedSlots || [])) {
    const key = `${fs.batchId}|${fs.subjectId}`;
    fixedCount[key] = (fixedCount[key] || 0) + 1;
  }
  for (const batch of data.batches) {
    for (const sid of batch.subjectIds) {
      const subj = data.subjects.find(s => s.id === sid);
      if (!subj) continue;
      const need = Math.max(0, (subj.sessionsPerWeek || 0) - (fixedCount[`${batch.id}|${sid}`] || 0));
      for (let i = 0; i < need; i++) {
        tasks.push({ batchId: batch.id, subjectId: subj.id, duration: Math.max(1, subj.duration || 1) });
      }
    }
  }
  return tasks;
}

function canAssignAt(data, state, t, dayIdx, startPeriod, facultyId, roomId) {
  const dur = t.duration;
  if (startPeriod + dur > data.periodsPerDay) return false;
  const subj = state.byId.subject[t.subjectId];
  const fac = state.byId.faculty[facultyId];
  const room = state.byId.room[roomId];
  if (!fac || !room) return false;
  if (!fac.canTeach.includes(subj.id)) return false;
  if (subj.roomTypeRequired && room.type !== subj.roomTypeRequired) return false;
  // capacity
  const batch = state.byId.batch[t.batchId];
  if (room.capacity < (batch.size || 0)) return false;
  // max per day/week for faculty
  if (state.facWeekCount[facultyId] + dur > fac.maxPerWeek) return false;
  if (state.facDayCount[facultyId][dayIdx] + dur > fac.maxPerDay) return false;
  for (let k = 0; k < dur; k++) {
    const p = startPeriod + k;
    if (state.occupancy.batch[dayIdx][p].has(t.batchId)) return false;
    if (state.occupancy.faculty[dayIdx][p].has(facultyId)) return false;
    if (state.occupancy.rooms[dayIdx][p].has(roomId)) return false;
  }
  return true;
}

function assign(data, state, assignments, t, dayIdx, startPeriod, facultyId, roomId) {
  const dur = t.duration;
  for (let k = 0; k < dur; k++) {
    const p = startPeriod + k;
    state.occupancy.batch[dayIdx][p].add(t.batchId);
    state.occupancy.faculty[dayIdx][p].add(facultyId);
    state.occupancy.rooms[dayIdx][p].add(roomId);
  }
  state.facWeekCount[facultyId] += dur;
  state.facDayCount[facultyId][dayIdx] += dur;
  assignments.push({
    dayIdx, periodIdx: startPeriod, duration: dur,
    subjectId: t.subjectId, batchId: t.batchId,
    roomId, facultyId
  });
}

function scoreSolution(data, assignments) {
  // Higher is better
  // Morning bias: earlier periods add more points
  let score = 0;
  for (const a of assignments) {
    const morningWeight = (data.periodsPerDay - a.periodIdx); // earlier -> larger
    score += morningWeight;
  }
  // Spread sessions for same (batch,subject) across days
  const map = {};
  for (const a of assignments) {
    const key = `${a.batchId}|${a.subjectId}`;
    if (!map[key]) map[key] = new Set();
    map[key].add(a.dayIdx);
  }
  for (const key of Object.keys(map)) {
    score += map[key].size * 2; // reward spread
  }
  return score;
}

function generateSingleTimetable(data) {
  const state = buildInitialState(data);
  const assignments = [];
  // place fixed first
  const fixedRes = placeFixedSlots(data, state, assignments);
  if (!fixedRes.ok) return null;
  // tasks
  const baseTasks = buildTasks(data);
  const tasks = shuffle(baseTasks);
  // pre-build candidate faculties per subject
  const facBySubject = {};
  for (const f of data.faculty) {
    for (const sid of f.canTeach) {
      (facBySubject[sid] ||= []).push(f.id);
    }
  }
  // try assign each task greedily with minor randomization
  const dayOrder = shuffle([...Array(data.days.length).keys()]);
  for (const t of tasks) {
    const facList = shuffle(facBySubject[t.subjectId] || []);
    if (facList.length === 0) return null;
    let placed = false;
    for (const d of dayOrder) {
      // Try morning to afternoon
      const periodOrder = [...Array(data.periodsPerDay - (t.duration - 1)).keys()];
      // slight bias towards earlier periods
      for (const p of periodOrder) {
        // pick a matching room
        const candidateRooms = shuffle(data.rooms.filter(r => {
          const subj = state.byId.subject[t.subjectId];
          if (subj.roomTypeRequired && r.type !== subj.roomTypeRequired) return false;
          const batch = state.byId.batch[t.batchId];
          return r.capacity >= (batch.size || 0);
        }));
        for (const fId of facList) {
          for (const r of candidateRooms) {
            if (canAssignAt(data, state, t, d, p, fId, r.id)) {
              assign(data, state, assignments, t, d, p, fId, r.id);
              placed = true;
              break;
            }
          }
          if (placed) break;
        }
        if (placed) break;
      }
      if (placed) break;
    }
    if (!placed) return null; // failed to place a task -> backtrack not implemented, return null
  }
  const score = scoreSolution(data, assignments);
  return { assignments, score };
}

export function generateMultipleTimetables(data, { maxSolutions = 3, maxAttempts = 2000, timeLimitMs = 2000 } = {}) {
  const solutions = [];
  const start = Date.now();
  let attempts = 0;
  while (solutions.length < maxSolutions && attempts < maxAttempts && (Date.now() - start) < timeLimitMs) {
    attempts++;
    const sol = generateSingleTimetable(data);
    if (sol) {
      // Simple de-dup by normalized signature
      const sig = JSON.stringify(sol.assignments.map(a => [a.dayIdx,a.periodIdx,a.batchId,a.subjectId,a.roomId,a.facultyId]).sort());
      if (!solutions.some(s => JSON.stringify(s.assignments.map(a => [a.dayIdx,a.periodIdx,a.batchId,a.subjectId,a.roomId,a.facultyId]).sort()) === sig)) {
        solutions.push(sol);
      }
    }
  }
  // Sort by score descending
  solutions.sort((a,b) => b.score - a.score);
  return solutions;
}
