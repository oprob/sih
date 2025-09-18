import Joi from 'joi';

// Validation schemas
export const schemas = {
  solveRequest: Joi.object({
    days: Joi.array().items(Joi.string()).min(1).max(7).required(),
    periodsPerDay: Joi.number().integer().min(1).max(12).required(),
    rooms: Joi.array().items(Joi.object({
      id: Joi.string().required(),
      name: Joi.string().required(),
      capacity: Joi.number().integer().min(1).required(),
      type: Joi.string().valid('lecture', 'lab').required()
    })).min(1).required(),
    subjects: Joi.array().items(Joi.object({
      id: Joi.string().required(),
      name: Joi.string().required(),
      sessionsPerWeek: Joi.number().integer().min(1).max(20).required(),
      duration: Joi.number().integer().min(1).max(4).default(1),
      roomTypeRequired: Joi.string().valid('lecture', 'lab').required()
    })).min(1).required(),
    batches: Joi.array().items(Joi.object({
      id: Joi.string().required(),
      name: Joi.string().required(),
      size: Joi.number().integer().min(1).required(),
      subjectIds: Joi.array().items(Joi.string()).min(1).required()
    })).min(1).required(),
    faculty: Joi.array().items(Joi.object({
      id: Joi.string().required(),
      name: Joi.string().required(),
      canTeach: Joi.array().items(Joi.string()).min(1).required(),
      maxPerDay: Joi.number().integer().min(1).max(12).required(),
      maxPerWeek: Joi.number().integer().min(1).max(50).required()
    })).min(1).required(),
    fixedSlots: Joi.array().items(Joi.object({
      dayIdx: Joi.number().integer().min(0).required(),
      periodIdx: Joi.number().integer().min(0).required(),
      subjectId: Joi.string().required(),
      batchId: Joi.string().required(),
      roomId: Joi.string().required(),
      facultyId: Joi.string().required()
    })).default([])
  }),

  queryParams: {
    maxSolutions: Joi.number().integer().min(1).max(10).default(3)
  }
};

// Validation middleware factory
export const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], { 
      abortEarly: false,
      stripUnknown: true 
    });
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({
        error: 'Validation Error',
        details: errorMessage,
        timestamp: new Date().toISOString()
      });
    }
    
    req[property] = value;
    next();
  };
};

// Cross-reference validation
export const validateCrossReferences = (req, res, next) => {
  const { rooms, subjects, batches, faculty, fixedSlots } = req.body;
  const errors = [];

  // Create ID sets for quick lookup
  const roomIds = new Set(rooms.map(r => r.id));
  const subjectIds = new Set(subjects.map(s => s.id));
  const batchIds = new Set(batches.map(b => b.id));
  const facultyIds = new Set(faculty.map(f => f.id));

  // Validate batch subject references
  for (const batch of batches) {
    for (const subjectId of batch.subjectIds) {
      if (!subjectIds.has(subjectId)) {
        errors.push(`Batch ${batch.id} references unknown subject ${subjectId}`);
      }
    }
  }

  // Validate faculty subject references
  for (const fac of faculty) {
    for (const subjectId of fac.canTeach) {
      if (!subjectIds.has(subjectId)) {
        errors.push(`Faculty ${fac.id} can teach unknown subject ${subjectId}`);
      }
    }
  }

  // Validate fixed slots references
  for (const slot of fixedSlots) {
    if (!roomIds.has(slot.roomId)) {
      errors.push(`Fixed slot references unknown room ${slot.roomId}`);
    }
    if (!subjectIds.has(slot.subjectId)) {
      errors.push(`Fixed slot references unknown subject ${slot.subjectId}`);
    }
    if (!batchIds.has(slot.batchId)) {
      errors.push(`Fixed slot references unknown batch ${slot.batchId}`);
    }
    if (!facultyIds.has(slot.facultyId)) {
      errors.push(`Fixed slot references unknown faculty ${slot.facultyId}`);
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Cross-reference Validation Error',
      details: errors,
      timestamp: new Date().toISOString()
    });
  }

  next();
};