# Digital Trust & Ownership Suite - Setup Guide

## Prerequisites

- **Node.js**: 20 LTS or higher
- **Docker & Docker Compose**: For containerized local development
- **Python**: 3.10+ (for forensic engine)
- **Git**: For version control

---

## Quick Start (5 minutes)

### 1. Clone Repository
```bash
git clone https://github.com/raghavfrequent-cmd/gwc-project.git
cd gwc-project
```

### 2. Setup Environment Variables
```bash
cp .env.example .env
# Edit .env and update sensitive values (API keys, secrets, etc.)
```

### 3. Start Local Development Stack
```bash
docker-compose up -d
```

This will start:
- PostgreSQL (port 5432)
- Redis (port 6379)
- MongoDB (port 27017)
- Elasticsearch (port 9200)
- Kibana (port 5601)
- Backend API (port 3000)
- Python Forensic Engine (port 5000)

### 4. Install Dependencies
```bash
npm install
```

### 5. Build Backend
```bash
npm run build
```

### 6. Start Development Server
```bash
npm run dev
```

Backend will be available at: `http://localhost:3000`
API docs (Swagger): `http://localhost:3000/api-docs`

---

## Detailed Setup Instructions

### Backend Setup

#### 1. Install Node Dependencies
```bash
npm install
```

#### 2. Build TypeScript
```bash
npm run build
```

#### 3. Run Development Server
```bash
npm run dev
```

The development server will:
- Use nodemon for hot-reload
- Display logs with Winston
- Auto-reload on file changes

#### 4. Verify Backend Health
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-19T10:30:00Z",
  "uptime": 1234,
  "services": {
    "database": "connected",
    "redis": "connected",
    "forensic_engine": "connected"
  }
}
```

---

### Database Setup

#### PostgreSQL Initialization

The `scripts/init.sql` is automatically executed when Docker Compose starts. It creates:

- **users** - User accounts and authentication
- **analysis** - Detection/analysis records
- **reports** - Forensic reports and platform submissions
- **audit_log** - Immutable audit trail
- **chain_of_custody** - Digital signature tracking
- **perceptual_hashes** - Hash database for Guardian Monitor
- **platform_credentials** - Encrypted platform API keys

Connect to PostgreSQL:
```bash
docker-compose exec postgres psql -U admin -d digital_trust
```

Useful queries:
```sql
-- Check all users
SELECT id, email, role, created_at FROM users;

-- View pending analysis
SELECT * FROM v_pending_analysis;

-- Check deepfake detections
SELECT file_name, confidence_score FROM v_deepfake_detections LIMIT 10;
```

#### MongoDB Initialization

The `scripts/mongo-init.js` is automatically executed when Docker Compose starts. It creates:

- **forensicReports** - Detailed forensic analysis results
- **detectionHistory** - Timeline of actions and events
- **monitoringEvents** - Guardian Monitor events

Connect to MongoDB:
```bash
docker-compose exec mongodb mongosh -u admin -p MongoPassword123 digital_trust
```

Useful queries:
```javascript
// List all forensic reports
db.forensicReports.find().limit(10);

// Find deepfakes with high confidence
db.forensicReports.find({ deepfakeDetected: true, confidenceScore: { $gte: 90 } });

// Count detection events by platform
db.monitoringEvents.aggregate([
  { $group: { _id: "$platformName", count: { $sum: 1 } } }
]);
```

---

### Redis Setup

Redis is pre-configured for:
- **Session Storage**: JWT tokens and user sessions
- **Job Queue**: Bull queue for forensic analysis jobs
- **Cache**: Model caching, API response caching

Connect to Redis:
```bash
docker-compose exec redis redis-cli -a RedisPassword123
```

Useful commands:
```bash
# Check queue status
KEYS "bull:*"

# Monitor jobs
LLEN bull:forensic-analysis:active

# Flush cache (development only)
FLUSHDB
```

---

### Python Forensic Engine Setup

#### 1. Navigate to Forensic Engine
```bash
cd forensic-engine
```

#### 2. Create Virtual Environment
```bash
python3 -m venv venv
source venv/bin/activate
```

#### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

#### 4. Download ML Models
```bash
python scripts/download_models.py
```

Models to download:
- InceptionV3 (Keras)
- XceptionNet (deepfake detection)
- FaceForensics++ checkpoint
- MediaPipe face detection

#### 5. Run Forensic Service
```bash
python app.py
```

Service available at: `http://localhost:5000`

Test the service:
```bash
curl http://localhost:5000/health
```

---

## Development Workflow

### Code Structure
```
src/
├── config/          # Database, Redis, environment
├── middleware/      # Auth, validation, error handling
├── models/          # Data schemas
├── services/        # Business logic
├── routes/          # API endpoints
├── utils/           # Helpers and utilities
└── types/           # TypeScript definitions
```

### Adding a New Endpoint

1. **Create Route Handler** (`src/routes/example.ts`):
```typescript
import { Router } from 'express';
import { authenticate } from '@middleware/auth';

const router = Router();

router.post('/analyze', authenticate, async (req, res) => {
  // Implementation
  res.json({ message: 'success' });
});

export default router;
```

2. **Register Route** (in `src/index.ts`):
```typescript
import exampleRoutes from '@routes/example';
app.use('/api/example', exampleRoutes);
```

3. **Test Endpoint**:
```bash
curl -X POST http://localhost:3000/api/example/analyze \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json"
```

---

## Testing

### Run All Tests
```bash
npm test
```

### Run Tests with Coverage
```bash
npm test -- --coverage
```

### Run Specific Test File
```bash
npm test -- src/services/analysis/__tests__/DeepfakeDetector.test.ts
```

### Watch Mode
```bash
npm run test:watch
```

---

## Docker Compose Commands

### Start Services
```bash
docker-compose up -d
```

### Stop Services
```bash
docker-compose down
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f forensic
```

### Rebuild Images
```bash
docker-compose build --no-cache
```

### Access Service Shells
```bash
# PostgreSQL
docker-compose exec postgres psql -U admin -d digital_trust

# MongoDB
docker-compose exec mongodb mongosh -u admin -p MongoPassword123 digital_trust

# Redis
docker-compose exec redis redis-cli -a RedisPassword123

# Backend
docker-compose exec backend sh
```

---

## Troubleshooting

### Port Already in Use
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Database Connection Error
```bash
# Verify PostgreSQL is running
docker-compose logs postgres

# Check connection
docker-compose exec postgres pg_isready
```

### Redis Connection Failed
```bash
# Check Redis status
docker-compose exec redis redis-cli -a RedisPassword123 ping
# Should respond: PONG
```

### Forensic Engine Not Found
```bash
# Check Python service
docker-compose logs forensic

# Ensure Python requirements are installed
pip install -r forensic-engine/requirements.txt
```

### Clear Cache and Rebuild
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

---

## Environment Variables Reference

See `.env.example` for all available variables. Key ones:

```env
# Application
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_USER=admin
DB_PASSWORD=SecurePassword123
DB_NAME=digital_trust

# Redis
REDIS_HOST=localhost
REDIS_PASSWORD=RedisPassword123

# MongoDB
MONGO_URI=mongodb://admin:MongoPassword123@localhost:27017/digital_trust

# JWT
JWT_SECRET=your-secret-key-change-in-production

# Forensic Engine
FORENSIC_SERVICE_URL=http://localhost:5000
FORENSIC_TIMEOUT=300000

# Social APIs
TWITTER_BEARER_TOKEN=xxx
FACEBOOK_ACCESS_TOKEN=xxx
TIKTOK_CLIENT_ID=xxx
YOUTUBE_API_KEY=xxx
```

---

## Deployment Checklist

Before deploying to production:

- [ ] Update `.env` with production values
- [ ] Set strong `JWT_SECRET` and database passwords
- [ ] Enable TLS/HTTPS on all endpoints
- [ ] Configure AWS S3 or GCS for evidence storage
- [ ] Set up monitoring (Prometheus, Grafana)
- [ ] Enable audit logging
- [ ] Configure backup strategy (daily DB backups)
- [ ] Test database replication (multi-region)
- [ ] Set up CI/CD pipeline (GitHub Actions)
- [ ] Load test with anticipated concurrency
- [ ] Security audit (OWASP Top 10)
- [ ] Legal compliance review (GDPR, CCPA)

---

## Next Steps

- ✅ Phase 1: Architecture & Tech Stack (COMPLETE)
- 🔜 Phase 2: Backend API Design
- 🔜 Phase 3: Forensic Engine Integration
- 🔜 Phase 4: Frontend Dashboard
- 🔜 Phase 5: Social Platform Integrations

For detailed API documentation, see `API.md`.
