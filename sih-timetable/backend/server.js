import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { generateMultipleTimetables } from './solver/improvedSolver.js';
import sample from './sampleData.js';
import logger from './middleware/logger.js';
import { 
  globalErrorHandler, 
  notFoundHandler, 
  asyncHandler, 
  AppError 
} from './middleware/errorHandler.js';
import { 
  validate, 
  validateCrossReferences, 
  schemas 
} from './middleware/validation.js';

const app = express();
const PORT = process.env.PORT || 4000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    timestamp: new Date().toISOString()
  }
});

const solveLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // limit solve requests
  message: {
    error: 'Too many solve requests, please wait before trying again.',
    timestamp: new Date().toISOString()
  }
});

app.use(limiter);
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const startTime = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info('Request completed', {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    });
  });
  next();
});

// Health check endpoint
app.get('/api/health', asyncHandler(async (req, res) => {
  const healthCheck = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0',
    memory: process.memoryUsage()
  };
  
  logger.info('Health check requested', healthCheck);
  res.json(healthCheck);
}));

// Sample data endpoint
app.get('/api/sample', asyncHandler(async (req, res) => {
  logger.info('Sample data requested');
  res.json({
    success: true,
    data: sample,
    timestamp: new Date().toISOString()
  });
}));

// Timetable solving endpoint
app.post('/api/solve', 
  solveLimiter,
  validate(schemas.solveRequest),
  validateCrossReferences,
  asyncHandler(async (req, res) => {
    const startTime = Date.now();
    logger.info('Timetable generation started', {
      rooms: req.body.rooms.length,
      subjects: req.body.subjects.length,
      batches: req.body.batches.length,
      faculty: req.body.faculty.length
    });

    const maxSolutions = Math.min(10, Number(req.query.max) || 3);
    const options = {
      maxSolutions,
      maxAttempts: Number(req.query.maxAttempts) || 3000,
      timeLimitMs: Number(req.query.timeLimit) || 5000
    };

    try {
      const solutions = generateMultipleTimetables(req.body, options);
      const duration = Date.now() - startTime;
      
      logger.info('Timetable generation completed', {
        solutionsFound: solutions.length,
        duration: `${duration}ms`,
        options
      });

      if (solutions.length === 0) {
        throw new AppError(
          'No valid timetable solutions found. Please check your constraints and try again.',
          400
        );
      }

      res.json({
        success: true,
        data: {
          solutions,
          metadata: {
            generatedAt: new Date().toISOString(),
            solutionCount: solutions.length,
            generationTime: `${duration}ms`,
            options
          }
        }
      });
    } catch (error) {
      logger.error('Timetable generation failed', {
        error: error.message,
        duration: `${Date.now() - startTime}ms`
      });
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        'Failed to generate timetables due to internal error. Please try again.',
        500
      );
    }
  })
);

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    name: 'SIH Timetable API',
    version: '2.0.0',
    description: 'Intelligent timetable scheduling system',
    endpoints: {
      'GET /api/health': 'Health check and system status',
      'GET /api/sample': 'Get sample data for testing',
      'POST /api/solve': 'Generate optimized timetables',
      'GET /api/docs': 'API documentation'
    },
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(globalErrorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

app.listen(PORT, () => {
  logger.info(`🚀 SIH Timetable API running on http://localhost:${PORT}`, {
    environment: process.env.NODE_ENV || 'development',
    port: PORT
  });
});

