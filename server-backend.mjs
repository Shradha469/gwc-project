import express from 'express';
import cors from 'cors';
import multer from 'multer';
import net from 'net';

const app = express();
const PORT = process.env.PORT || 3000;

// Function to check if port is available
function checkPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close();
      resolve(true);
    });
    server.listen(port, '0.0.0.0');
  });
}

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Middleware
app.use(cors({
  origin: ['http://localhost:3001', 'http://localhost:5173', 'http://127.0.0.1:3001'],
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Digital Trust - Backend API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Root endpoint
app.get('/', (req, res) => {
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
app.get('/api/v1/analysis', (req, res) => {
  res.json({
    status: 'success',
    data: [],
    message: 'No analyses yet'
  });
});

app.post('/api/v1/analysis', (req, res) => {
  res.json({
    status: 'submitted',
    analysisId: 'test-' + Date.now(),
    message: 'Analysis submitted successfully'
  });
});

// Mock guardian endpoint
app.get('/api/v1/guardian', (req, res) => {
  res.json({
    status: 'success',
    data: [],
    message: 'No guardians monitoring'
  });
});

app.get('/api/v1/guardian/escalation-pending', (req, res) => {
  res.json({
    status: 'success',
    escalationPending: []
  });
});

// Deepfake detection endpoint
app.post('/api/v1/analysis/deepfake-detect', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No file uploaded'
      });
    }

    // Simulate deepfake detection analysis
    const startTime = Date.now();

    // Mock model results (simulating ensemble voting)
    const xceptionScore = Math.random();
    const inceptionScore = Math.random();
    const faceforensicsScore = Math.random();

    // Average of models
    const averageScore = (xceptionScore + inceptionScore + faceforensicsScore) / 3;
    const isDeepfake = averageScore > 0.5;

    const processingTime = Date.now() - startTime;

    res.json({
      is_deepfake: isDeepfake,
      confidence_score: averageScore,
      deepfake_type: isDeepfake ? (Math.random() > 0.5 ? 'Face Swap' : 'Facial Reenactment') : null,
      model_results: {
        xception: xceptionScore,
        inception: inceptionScore,
        faceforensics: faceforensicsScore
      },
      processing_time_ms: processingTime,
      status: 'completed'
    });
  } catch (error) {
    console.error('Deepfake detection error:', error);
    res.status(500).json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Analysis failed'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Middleware error:', err);
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        status: 'error',
        message: 'File too large. Maximum size is 50MB'
      });
    }
  }
  res.status(500).json({
    status: 'error',
    message: err.message || 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route not found: ${req.method} ${req.path}`
  });
});

// Start server
let server;

async function startServer() {
  try {
    const portAvailable = await checkPortAvailable(PORT);
    if (!portAvailable) {
      console.error(`❌ Error: Port ${PORT} is already in use`);
      console.error('Please close the existing server or use a different port');
      process.exit(1);
    }

    server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`
╔════════════════════════════════════════════════════╗
║   Digital Trust & Ownership Suite - Backend API    ║
║   Version: 1.0.0                                   ║
║   Environment: ${(process.env.NODE_ENV || 'development').padEnd(35, ' ')}║
║   Port: ${PORT.toString().padEnd(41, ' ')}║
╚════════════════════════════════════════════════════╝
      `);
      console.log(`✅ Server is running on http://localhost:${PORT}`);
      console.log(`📋 Health check: http://localhost:${PORT}/health`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Error: Port ${PORT} is already in use`);
        process.exit(1);
      } else {
        console.error('Server error:', err);
        process.exit(1);
      }
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  if (server) {
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  }
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  if (server) {
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
startServer();

export default app;
