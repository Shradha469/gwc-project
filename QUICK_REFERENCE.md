# Quick Reference - Frontend vs Backend

## 🎯 The Solution

The project has **TWO separate servers**:
1. **Frontend** (React + Vite) → Port 3001
2. **Backend** (Express API) → Port 3000

You need to run **BOTH in different terminals**.

---

## ✅ Correct Setup

### Terminal 1: Start Backend API
```bash
npm run dev:backend
```

Expected output:
```
╔════════════════════════════════════════════════════╗
║   Digital Trust & Ownership Suite - Backend API    ║
║   Port: 3000                                       ║
╚════════════════════════════════════════════════════╝

Server is running on http://localhost:3000
```

### Terminal 2: Start Frontend
```bash
npm run dev
```

Expected output:
```
VITE v5.0.0  ready in 123 ms

➜  Local:   http://localhost:3001/
```

---

## 🔗 Port Forwarding (GitHub Codespaces)

### Forward Port 3001 (Frontend)
1. Click "Ports" tab at bottom of VS Code
2. Click "+"
3. Type: `3001`
4. Right-click → Copy URL
5. Paste in browser

Example URL:
```
https://redesigned-succotash-x5q6v44rxpvqfvqgw-3001.app.github.dev
```

### Forward Port 3000 (Backend - Optional)
If you want to test API directly:
1. Click "Ports" tab
2. Click "+"
3. Type: `3000`
4. Right-click → Copy URL

Example URL:
```
https://redesigned-succotash-x5q6v44rxpvqfvqgw-3000.app.github.dev
```

---

## 📊 Available Commands

```bash
# Frontend (Vite) - Port 3001
npm run dev
npm run dev:frontend

# Backend (Express) - Port 3000
npm run dev:backend

# Full server (all services with Docker)
npm run dev:full

# Build frontend
npm run build

# Preview built frontend
npm run preview
```

---

## 🧪 Testing

### Test Frontend
```bash
# Should return HTML
curl https://YOUR_FRONTEND_URL/

# Or just open in browser
open https://YOUR_FRONTEND_URL
```

### Test Backend API
```bash
# Should return JSON
curl https://YOUR_BACKEND_URL/health

# Response:
# {
#   "status": "ok",
#   "timestamp": "...",
#   "service": "Digital Trust - Backend API"
# }
```

### Test API from Frontend
The frontend automatically proxies API calls to port 3000:
- Frontend makes request to `/api/v1/guardian`
- Vite proxy forwards to `http://localhost:3000/api/v1/guardian`
- Works seamlessly!

---

## ⚠️ Common Mistakes

### ❌ Running `npm run dev` for backend
**WRONG:** This now runs Vite (frontend)

**RIGHT:** Use `npm run dev:backend` for backend

### ❌ Only running one server
You need **BOTH terminals** running:
- Terminal 1: Backend
- Terminal 2: Frontend

### ❌ Forwarding wrong port
- Frontend: Port **3001** ← This is the visual dashboard
- Backend: Port **3000** ← This is the API

---

## 🚀 Full Setup (2 Terminals)

### Terminal 1:
```bash
npm run dev:backend
```

Wait for: `Server is running on http://localhost:3000`

### Terminal 2:
```bash
npm run dev
```

Wait for: `➜  Local:   http://localhost:3001/`

### Terminal 3 (Optional - for testing):
```bash
# Test backend
curl http://localhost:3000/health

# Test frontend
curl http://localhost:3001/
```

---

## 📱 What You'll See

### Frontend URL (Port 3001):
- ✅ Guardian Monitor Dashboard
- ✅ Copy percentage progress
- ✅ Status cards
- ✅ Action buttons
- ✅ Full UI with styling

### Backend URL (Port 3000):
- ✅ JSON API responses
- ✅ Health status
- ✅ API endpoints
- ✅ Not meant for browsing (API only)

---

## 🔄 Development Workflow

1. **Start both servers** (2 terminals)
2. **Edit code** - Changes auto-reload
3. **Frontend**: Saves trigger hot-reload
4. **Backend**: Saves trigger nodemon restart
5. **Browser**: Auto-updates without manual refresh

---

## 📝 Summary

| Command | Port | Purpose | Terminal |
|---------|------|---------|----------|
| `npm run dev` | 3001 | Frontend (React) | Terminal 2 |
| `npm run dev:backend` | 3000 | Backend API | Terminal 1 |
| `npm run dev:full` | 3000 | Full with databases | Terminal 1 |

**Start both and you're good to go!** 🎉 Guide - Digital Trust & Ownership Suite

## 🚀 Start Development in 30 Seconds

```bash
# Clone
git clone https://github.com/raghavfrequent-cmd/gwc-project.git && cd gwc-project

# Setup
cp .env.example .env

# Run
docker-compose up -d
npm install
npm run dev
```

**Backend**: http://localhost:3000  
**All services**: http://localhost:3000/health

---

## 📂 Important Files at a Glance

| File | Purpose | When to Use |
|------|---------|------------|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Tech stack recommendations | Planning & design decisions |
| [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) | System diagrams (7 Mermaid) | Understanding architecture |
| [API.md](API.md) | Complete REST API docs | Building client code |
| [SETUP.md](SETUP.md) | Installation & deployment | Setting up environments |
| [docker-compose.yml](docker-compose.yml) | Local dev services | Running development stack |
| [package.json](package.json) | Backend dependencies | Installing Node packages |
| [scripts/init.sql](scripts/init.sql) | PostgreSQL schema | Database setup |
| [scripts/mongo-init.js](scripts/mongo-init.js) | MongoDB schema | MongoDB collections |

---

## 🔧 Common Commands

### Development
```bash
npm run dev          # Start dev server (hot-reload)
npm run build        # Build TypeScript → JavaScript
npm run lint         # Check code quality
npm run format       # Auto-format code
npm test             # Run tests
npm run test:watch   # Tests in watch mode
```

### Docker
```bash
docker-compose up -d        # Start all services
docker-compose down         # Stop all services
docker-compose logs -f      # View logs (all services)
docker-compose logs -f api  # View logs (specific service)
docker-compose exec postgres psql -U admin -d digital_trust  # PostgreSQL shell
docker-compose exec mongodb mongosh -u admin digital_trust   # MongoDB shell
docker-compose exec redis redis-cli -a RedisPassword123      # Redis CLI
```

### Database
```bash
# PostgreSQL
docker-compose exec postgres psql -U admin -d digital_trust
> SELECT * FROM users;
> SELECT * FROM v_pending_analysis;

# MongoDB
docker-compose exec mongodb mongosh
> use digital_trust
> db.forensicReports.find().limit(5)

# Redis
docker-compose exec redis redis-cli -a RedisPassword123
> KEYS *
> LLEN bull:forensic-analysis:active
```

---

## 🏗️ Project Structure

```
gwc-project/
├── src/                    # Backend code (Phase 2)
│   ├── config/            # DB, Redis, environment
│   ├── models/            # Data schemas
│   ├── services/          # Business logic
│   ├── routes/            # API endpoints
│   ├── middleware/        # Auth, validation
│   └── utils/             # Helpers
├── forensic-engine/       # Python ML service
│   ├── app.py            # FastAPI main
│   ├── models/           # ML models
│   └── requirements.txt
├── frontend/             # React dashboard (Phase 4)
├── scripts/
│   ├── init.sql         # PostgreSQL schema
│   └── mongo-init.js    # MongoDB schema
├── ARCHITECTURE.md       # Tech stack
├── SYSTEM_DESIGN.md     # Diagrams
├── API.md               # REST API docs
├── SETUP.md             # Installation guide
├── docker-compose.yml   # Local development
├── Dockerfile           # Backend container
└── README.md            # Project overview
```

---

## 📡 API Endpoints

### Auth
```
POST /api/v1/auth/register     - Create account
POST /api/v1/auth/login        - Get token
POST /api/v1/auth/refresh      - Refresh token
POST /api/v1/auth/logout       - Logout
```

### Analysis
```
POST /api/v1/analysis/submit         - Upload image/video
GET  /api/v1/analysis/{id}           - Get status
GET  /api/v1/analysis                - List history
DELETE /api/v1/analysis/{id}         - Cancel analysis
```

### Reports
```
POST /api/v1/reports/generate/{id}              - Generate report
GET  /api/v1/reports/{id}                       - Get report
GET  /api/v1/reports/{id}/download?format=pdf  - Download PDF
POST /api/v1/reports/{id}/submit-to-platform   - Submit to platform
GET  /api/v1/reports/{id}/submission-status    - Check status
```

### Guardian Monitor
```
POST /api/v1/monitor/start          - Start monitoring
GET  /api/v1/monitor/{sessionId}    - Get results
POST /api/v1/monitor/{sessionId}/stop - Stop monitoring
```

### User Profile
```
GET    /api/v1/users/profile           - Get profile
PATCH  /api/v1/users/profile           - Update profile
POST   /api/v1/users/credentials       - Add platform API
GET    /api/v1/users/credentials       - List credentials
```

### Admin
```
GET /api/v1/admin/analytics       - Dashboard stats
GET /api/v1/admin/users           - User management
GET /api/v1/admin/audit-log       - Audit trail
```

**Full docs**: See [API.md](API.md)

---

## 🗄️ Database Models

### PostgreSQL (Relational)
- `users` - Accounts, roles, organizations
- `analysis` - Detection records with confidence scores
- `reports` - Forensic & legal reports
- `audit_log` - Immutable audit trail
- `chain_of_custody` - Digital signatures
- `perceptual_hashes` - Hash database for Guardian Monitor
- `platform_credentials` - Encrypted API keys

### MongoDB (Flexible)
- `forensicReports` - Detailed ML analysis results
- `detectionHistory` - Event timeline
- `monitoringEvents` - Guardian Monitor results

### Redis
- Session cache
- Job queue (Bull)
- Model cache

### Elasticsearch
- Full-text search on reports
- Geolocation filtering

---

## 🤖 Forensic Models

| Model | Purpose | Accuracy | Speed |
|-------|---------|----------|-------|
| **XceptionNet** | Deepfake detection | ~95% | Fast |
| **InceptionV3** | Image classification | ~95% | Fast |
| **FaceForensics++** | Face manipulation | ~99% | Medium |
| **MediaPipe** | Face landmarks & liveness | Real-time | Very fast |
| **RawNet3** | Audio forensics | ~94% | Medium |

**Strategy**: Ensemble voting - confidence from multiple models

---

## 🔐 Security Checklist

- ✅ OAuth 2.0 + JWT authentication
- ✅ TLS 1.3 encryption in transit
- ✅ AES-256 encryption at rest
- ✅ Rate limiting (100 req/15 min)
- ✅ Input validation (Joi)
- ✅ SQL injection prevention
- ✅ CORS protection
- ✅ Immutable audit logs
- ✅ Digital signatures
- ✅ GDPR/CCPA compliance

---

## 🌍 Deployment Targets

### Development
- Local: Docker Compose (all services)
- DevOps: Container stack with health checks

### Production
- Cloud: AWS (ECS, Lambda, RDS, S3) or GCP (Cloud Run, Cloud SQL, GCS)
- Orchestration: Kubernetes with Helm
- Multi-region: Active-active failover
- Database: PostgreSQL primary + read replicas
- Cache: Redis cluster
- Monitoring: Prometheus + Grafana

---

## 📊 Performance Targets

```
Image Analysis:        < 5 seconds      (GPU accelerated)
Video Processing:      1 hour → 30 min  (Multi-GPU)
API Reporting:         < 2 seconds      (Pre-formatted)
Search Response:       < 100ms          (Elasticsearch)
System Uptime:         99.9%            (Multi-region)
Concurrent Users:      10,000+          (Kubernetes HPA)
```

---

## 🐛 Troubleshooting

### Services won't start
```bash
# Check logs
docker-compose logs -f

# Rebuild
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

### Port already in use
```bash
# Find process
lsof -i :3000

# Kill it
kill -9 <PID>
```

### Database connection error
```bash
# Check PostgreSQL
docker-compose exec postgres pg_isready

# Check MongoDB
docker-compose exec mongodb mongosh --eval "db.adminCommand('ping')"

# Check Redis
docker-compose exec redis redis-cli ping
```

### Environment variables missing
```bash
# Copy template
cp .env.example .env

# Edit with values
nano .env
```

---

## 📞 Support Resources

- **Docs**: [SETUP.md](SETUP.md) - Installation guide
- **API**: [API.md](API.md) - REST endpoint reference
- **Architecture**: [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) - System diagrams
- **Tech Stack**: [ARCHITECTURE.md](ARCHITECTURE.md) - Technology decisions

---

## 🎯 Next Phase (Phase 2)

**Focus**: Backend API Development

**Tasks**:
1. Implement Express.js routes
2. Set up database connections
3. Create authentication middleware
4. Implement job queue
5. Build service layer

**Timeline**: 2-3 weeks

---

## ✨ Key Metrics

| Aspect | Status | Details |
|--------|--------|---------|
| **Architecture** | ✅ Complete | 7 Mermaid diagrams |
| **Tech Stack** | ✅ Complete | Frontend, Backend, Forensics |
| **Databases** | ✅ Complete | PostgreSQL, MongoDB, Redis, ES |
| **APIs** | ✅ Complete | 25+ endpoints documented |
| **Security** | ✅ Complete | OAuth 2.0, JWT, AES-256, TLS 1.3 |
| **Documentation** | ✅ Complete | 8 comprehensive guides |
| **Infrastructure** | ✅ Complete | Docker Compose, Kubernetes ready |

---

## 🚀 Project Status

```
Phase 1: Architecture & Tech Stack     ✅ COMPLETE
Phase 2: Backend API Development      🔜 Next
Phase 3: Forensic Engine              🔜 Upcoming
Phase 4: Frontend Dashboard           🔜 Upcoming
Phase 5: Social Platform APIs         🔜 Upcoming
```

---

**Last Updated**: January 19, 2024  
**Project**: Digital Trust & Ownership Suite  
**Version**: 1.0.0 (Phase 1)
