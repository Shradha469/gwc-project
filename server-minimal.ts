/**
 * Digital Trust & Ownership Suite - Minimal Backend API
 * Used for testing without full dependencies
 */

import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3001'],
  credentials: true
}));
app.use(express.json());

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Digital Trust - Backend API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    service: 'Digital Trust & Ownership Suite - Backend API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      api: {
        analysis: '/api/v1/analysis',
        guardian: '/api/v1/guardian'
      }
    }
  });
});

// Mock analysis endpoint
app.get('/api/v1/analysis', (req: Request, res: Response) => {
  res.json({
    analyses: []
  });
});

app.post('/api/v1/analysis', (req: Request, res: Response) => {
  res.json({
    status: 'submitted',
    analysisId: 'test-' + Date.now(),
    message: 'Analysis submitted successfully'
  });
});

// Mock guardian endpoint
app.get('/api/v1/guardian', (req: Request, res: Response) => {
  res.json({
    monitors: []
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route not found: ${req.method} ${req.path}`
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════╗
║   Digital Trust & Ownership Suite - Backend API    ║
║   Version: 1.0.0                                   ║
║   Environment: ${(process.env.NODE_ENV || 'development').padEnd(35, ' ')}║
║   Port: ${PORT.toString().padEnd(41, ' ')}║
╚════════════════════════════════════════════════════╝
  `);
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;
