/**
 * Digital Trust & Ownership Suite - Backend API
 * Main application entry point
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import routes
import analysisRoutes from './routes/analysis.js';
import guardianRoutes from './routes/guardian.js';
import logger from './utils/logger.js';

/**
 * SIMPLE EXPLANATION:
 * This is the main file that starts the entire backend:
 * 1. Creates the Express server
 * 2. Sets up security (helmet, CORS, rate limiting)
 * 3. Registers all the routes (like registering doors to the building)
 * 4. Starts listening on a port
 */

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Security: Add security headers
app.use(helmet());

// CORS: Allow cross-origin requests
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3001'],
    credentials: true
  })
);

// Compression: Compress responses
app.use(compression());

// Body parsing: JSON and URL-encoded
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Rate limiting: Protect against brute force
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 min
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10), // 100 requests
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false // Disable `X-RateLimit-*` headers
});

app.use(limiter);

// Ensure uploads directory exists
const uploadsDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.path} - ${req.ip}`);
  next();
});

// ============================================================================
// ROUTES
// ============================================================================

/**
 * Health check endpoint
 * Shows that the server is running
 */
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Digital Trust - Backend API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

/**
 * Root endpoint
 * Shows available endpoints
 */
app.get('/', (req: Request, res: Response) => {
  res.json({
    service: 'Digital Trust & Ownership Suite - Backend API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      api: {
        analysis: '/api/v1/analysis/submit',
        referenceAnalysis: '/api/v1/analysis/submit-with-reference',
        reportInstagram: '/api/v1/analysis/:analysisId/report/instagram',
        reportTwitter: '/api/v1/analysis/:analysisId/report/twitter',
        guardian: '/api/v1/guardian/monitor',
        docs: '/api/docs'
      }
    }
  });
});

/**
 * Register analysis routes
 * All routes under /api/v1/analysis/
 */
app.use('/api/v1/analysis', analysisRoutes);

/**
 * Register guardian monitor routes
 * All routes under /api/v1/guardian/
 */
app.use('/api/v1/guardian', guardianRoutes);

// ============================================================================
// ERROR HANDLING
// ============================================================================

/**
 * 404 Not Found handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route not found: ${req.method} ${req.path}`
  });
});

/**
 * Error handler middleware
 * Catches all errors from routes
 */
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  logger.error('Unhandled error', error);

  // Multer errors
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      error: 'UPLOAD_ERROR',
      message: error.message
    });
  }

  // Validation errors
  if (error.message?.includes('only JPG')) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: error.message
    });
  }

  // Default error
  res.status(error.status || 500).json({
    error: error.code || 'INTERNAL_ERROR',
    message: error.message || 'An unexpected error occurred',
    requestId: req.headers['x-request-id'] || 'unknown'
  });
});

// ============================================================================
// START SERVER
// ============================================================================

const server = app.listen(PORT, () => {
  logger.info(`
    ╔════════════════════════════════════════════════════╗
    ║   Digital Trust & Ownership Suite - Backend API    ║
    ║   Version: 1.0.0                                   ║
    ║   Environment: ${process.env.NODE_ENV || 'development'}                                    ║
    ║   Port: ${PORT}                                         ║
    ║   Forensic Engine: ${process.env.FORENSIC_SERVICE_URL || 'http://localhost:5000'}║
    ╚════════════════════════════════════════════════════╝
  `);
  logger.info(`Server is running on http://localhost:${PORT}`);
  logger.info(`Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

export default app;
