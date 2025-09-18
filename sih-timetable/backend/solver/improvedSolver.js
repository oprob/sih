// Improved timetable scheduler with better constraint validation and error reporting

function validateInput(data) {
  const errors = [];
  
  if (!data.days || data.days.length === 0) {
    errors.push('No working days defined');
  }
  
  if (!data.periodsPerDay || data.periodsPerDay < 1) {
    errors.push('Invalid periods per day');
  }
  
  if (!data.rooms || data.rooms.length === 0) {
    errors.push('No rooms available');
  }
  
  if (!data.subjects || data.subjects.length === 0) {
    errors.push('No subjects defined');
  }
  
  if (!data.batches || data.batches.length === 0) {
    errors.push('No batches created');
  }
  
  if (!data.faculty || data.faculty.length === 0) {
    errors.push('No faculty assigned');
  }

  // Check if all subjects have at least one qualified faculty
  if (data.subjects && data.faculty) {
    for (const subject of data.subjects) {
      const qualifiedFaculty = data.faculty.filter(f => f.canTeach.includes(subject.id));
      if (qualifiedFaculty.length === 0) {
        errors.push(`No faculty can teach "${subject.name}" (${subject.id})`);
      }
    }
  }

  // Check room capacity vs batch sizes
  if (data.rooms && data.batches) {
    for (const batch of data.batches) {
      const suitableRooms = data.rooms.filter(r => r.capacity >= batch.size);
      if (suitableRooms.length === 0) {
        errors.push(`No room has sufficient capacity for batch "${batch.name}" (${batch.size} students)`);
      }
    }
  }

  // Calculate capacity requirements
  if (data.batches && data.subjects && data.rooms && data.days) {
    let totalRequired = 0;
    let lecturePeriods = 0;
    let labPeriods = 0;

    const subjectMap = Object.fromEntries(data.subjects.map(s => [s.id, s]));
    
    for (const batch of data.batches) {
      for (const subjectId of batch.subjectIds) {
        const subject = subjectMap[subjectId];
        if (subject) {
          const periods = subject.sessionsPerWeek * (subject.duration || 1);
          totalRequired += periods;
          
          if (subject.roomTypeRequired === 'lab') {
            labPeriods += periods;
          } else {
            lecturePeriods += periods;
          }
        }
      }
    }

    const totalCapacity = data.days.length * data.periodsPerDay * data.rooms.length;
    const lectureCapacity = data.days.length * data.periodsPerDay * data.rooms.filter(r => r.type === 'lecture').length;
    const labCapacity = data.days.length * data.periodsPerDay * data.rooms.filter(r => r.type === 'lab').length;

    if (totalRequired > totalCapacity) {
      errors.push(`Insufficient capacity: need ${totalRequired} periods but only ${totalCapacity} available`);
    }

    if (lecturePeriods > lectureCapacity) {
      errors.push(`Insufficient lecture room capacity: need ${lecturePeriods} but only ${lectureCapacity} available`);
    }

    if (labPeriods > labCapacity) {
      errors.push(`Insufficient lab capacity: need ${labPeriods} but only ${labCapacity} available`);
    }
  }

  return errors;
}

function buildRequirementsList(data) {
  const requirements = [];
  const subjectMap = Object.fromEntries(data.subjects.map(s => [s.id, s]));
  
  for (const batch of data.batches) {
    for (const subjectId of batch.subjectIds) {
      const subject = subjectMap[subjectId];
      if (subject) {
        for (let session = 0; session < subject.sessionsPerWeek; session++) {
          requirements.push({
            batchId: batch.id,
            subjectId: subject.id,
            duration: subject.duration || 1,
            roomTypeRequired: subject.roomTypeRequired || 'lecture',
            sessionIndex: session
          });
        }
      }
    }
  }
  
  // Shuffle for better distribution
  return shuffle(requirements);
}

function shuffle(arr) {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function findAvailableSlot(requirement, data, state) {
  const { batchId, subjectId, duration, roomTypeRequired } = requirement;
  const { days, periodsPerDay } = data;
  
  // Get qualified faculty for this subject
  const qualifiedFaculty = data.faculty.filter(f => 
    f.canTeach.includes(subjectId) &&
    state.facultyWeeklyHours[f.id] + duration <= f.maxPerWeek
  );
  
  if (qualifiedFaculty.length === 0) {
    return null; // No available faculty
  }

  // Get suitable rooms
  const batch = data.batches.find(b => b.id === batchId);
  const suitableRooms = data.rooms.filter(r => 
    r.type === roomTypeRequired && 
    r.capacity >= batch.size
  );
  
  if (suitableRooms.length === 0) {
    return null; // No suitable rooms
  }

  // Try to find a slot
  for (let dayIdx = 0; dayIdx < days.length; dayIdx++) {
    for (let periodIdx = 0; periodIdx <= periodsPerDay - duration; periodIdx++) {
      // Check if batch is free for the duration
      let batchFree = true;
      for (let d = 0; d < duration; d++) {
        if (state.schedule[dayIdx][periodIdx + d].batches.has(batchId)) {
          batchFree = false;
          break;
        }
      }
      
      if (!batchFree) continue;

      // Try to assign faculty and room
      for (const faculty of qualifiedFaculty) {
        // Check if faculty is free and hasn't exceeded daily limit
        if (state.facultyDailyHours[faculty.id][dayIdx] + duration > faculty.maxPerDay) {
          continue;
        }

        let facultyFree = true;
        for (let d = 0; d < duration; d++) {
          if (state.schedule[dayIdx][periodIdx + d].faculty.has(faculty.id)) {
            facultyFree = false;
            break;
          }
        }
        
        if (!facultyFree) continue;

        // Try to assign a room
        for (const room of suitableRooms) {
          let roomFree = true;
          for (let d = 0; d < duration; d++) {
            if (state.schedule[dayIdx][periodIdx + d].rooms.has(room.id)) {
              roomFree = false;
              break;
            }
          }
          
          if (roomFree) {
            // Found a valid slot!
            return {
              dayIdx,
              periodIdx,
              duration,
              subjectId,
              batchId,
              facultyId: faculty.id,
              roomId: room.id
            };
          }
        }
      }
    }
  }
  
  return null; // No slot found
}

function applyAssignment(assignment, state) {
  const { dayIdx, periodIdx, duration, batchId, facultyId, roomId } = assignment;
  
  for (let d = 0; d < duration; d++) {
    const slot = state.schedule[dayIdx][periodIdx + d];
    slot.batches.add(batchId);
    slot.faculty.add(facultyId);
    slot.rooms.add(roomId);
  }
  
  state.facultyWeeklyHours[facultyId] += duration;
  state.facultyDailyHours[facultyId][dayIdx] += duration;
}

function removeAssignment(assignment, state) {
  const { dayIdx, periodIdx, duration, batchId, facultyId, roomId } = assignment;
  
  for (let d = 0; d < duration; d++) {
    const slot = state.schedule[dayIdx][periodIdx + d];
    slot.batches.delete(batchId);
    slot.faculty.delete(facultyId);
    slot.rooms.delete(roomId);
  }
  
  state.facultyWeeklyHours[facultyId] -= duration;
  state.facultyDailyHours[facultyId][dayIdx] -= duration;
}

function initializeState(data) {
  const { days, periodsPerDay } = data;
  
  const schedule = [];
  for (let d = 0; d < days.length; d++) {
    schedule[d] = [];
    for (let p = 0; p < periodsPerDay; p++) {
      schedule[d][p] = {
        batches: new Set(),
        faculty: new Set(),
        rooms: new Set()
      };
    }
  }
  
  const facultyWeeklyHours = {};
  const facultyDailyHours = {};
  
  for (const faculty of data.faculty) {
    facultyWeeklyHours[faculty.id] = 0;
    facultyDailyHours[faculty.id] = {};
    for (let d = 0; d < days.length; d++) {
      facultyDailyHours[faculty.id][d] = 0;
    }
  }
  
  return {
    schedule,
    facultyWeeklyHours,
    facultyDailyHours
  };
}

function solveTimetable(data, options = {}) {
  const maxAttempts = options.maxAttempts || 1000;
  const timeLimit = options.timeLimitMs || 5000;
  const startTime = Date.now();
  
  // Validate input
  const validationErrors = validateInput(data);
  if (validationErrors.length > 0) {
    throw new Error(`Validation failed: ${validationErrors.join('; ')}`);
  }
  
  // Build requirements list
  const requirements = buildRequirementsList(data);
  
  if (requirements.length === 0) {
    return { assignments: [], conflicts: 0 };
  }

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (Date.now() - startTime > timeLimit) {
      break; // Time limit exceeded
    }

    const state = initializeState(data);
    const assignments = [];
    let success = true;
    
    // Try to place all requirements
    const shuffledRequirements = shuffle(requirements);
    
    for (const requirement of shuffledRequirements) {
      const assignment = findAvailableSlot(requirement, data, state);
      
      if (!assignment) {
        success = false;
        break; // Failed to place this requirement
      }
      
      applyAssignment(assignment, state);
      assignments.push(assignment);
    }
    
    if (success) {
      return { assignments, conflicts: 0 };
    }
  }
  
  // If we get here, we couldn't find a complete solution
  throw new Error('No valid timetable solutions found. Please check your constraints and try again.');
}

export function generateMultipleTimetables(data, options = {}) {
  const maxSolutions = Math.min(options.maxSolutions || 3, 10);
  const solutions = [];
  
  for (let i = 0; i < maxSolutions; i++) {
    try {
      const solution = solveTimetable(data, {
        ...options,
        maxAttempts: Math.floor(options.maxAttempts / maxSolutions) || 1000
      });
      solutions.push(solution);
    } catch (error) {
      if (solutions.length === 0) {
        // If we can't generate even one solution, throw the error
        throw error;
      }
      // Otherwise, just stop generating more solutions
      break;
    }
  }
  
  return solutions;
}