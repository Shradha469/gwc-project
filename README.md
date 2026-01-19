# Digital Trust & Ownership Suite

> A modern, AI-powered deepfake detection and content protection platform for defending digital integrity across social platforms.

## 🎯 Project Overview

The **Digital Trust & Ownership Suite** is an enterprise-grade solution combining forensic analysis and content protection to detect, track, and report deepfake media. Built on cutting-edge ML forensics and automated platform reporting, this system empowers creators and platforms to maintain digital integrity.

### Core Components

1. **Deepfake Detector** - Advanced AI forensics with multi-model consensus
2. **Guardian Monitor** - Continuous cross-platform content surveillance  
3. **Central Reporting Engine** - Immutable chain-of-custody & automated platform submissions

---

## ✨ Key Features

- 🤖 **Multi-Model Deepfake Detection** - Consensus-based analysis using XceptionNet, InceptionV3, FaceForensics++
- 🔍 **Guardian Monitor** - Real-time perceptual hashing and content tracking across platforms
- 📋 **Automated Reporting** - Direct API integration with Twitter/X, Facebook, TikTok, YouTube
- 🔐 **Chain of Custody** - Immutable audit logs with digital signatures for legal compliance
- ⚡ **High-Performance** - Sub-5 second image analysis, multi-GPU support for video processing
- 🌍 **Multi-Region Deployment** - Global infrastructure with active-active failover
- 📊 **Real-Time Dashboard** - Live monitoring and analytics for forensic findings
- 🔒 **Enterprise Security** - OAuth 2.0, JWT, AES-256, TLS 1.3

---

## 🏗️ Architecture

### Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 + TypeScript | Interactive web dashboard |
| **Backend** | Node.js 20 + Express.js + TypeScript | REST API & job orchestration |
| **Forensics** | Python 3.10 + FastAPI | ML inference & image processing |
| **Databases** | PostgreSQL + MongoDB | Relational & flexible schemas |
| **Cache/Queue** | Redis + Bull | Session & forensic job queue |
| **Search** | Elasticsearch | Full-text report search |
| **Infrastructure** | Docker + Kubernetes | Containerization & orchestration |

### System Architecture

![Architecture Diagram](docs/architecture.png)

See [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) for detailed Mermaid diagrams including:
- Component interaction flows
- Data pipeline architecture
- Deepfake Detector & Guardian Monitor integration
- Central Reporting Engine chain-of-custody

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20 LTS
- Docker & Docker Compose
- Python 3.10+

### Setup (5 minutes)

```bash
# Clone repository
git clone https://github.com/raghavfrequent-cmd/gwc-project.git
cd gwc-project

# Setup environment
cp .env.example .env

# Start services (PostgreSQL, Redis, MongoDB, Elasticsearch)
docker-compose up -d

# Install dependencies
npm install

# Start development server
npm run dev
```

Backend: http://localhost:3000  
API Docs: http://localhost:3000/api-docs

For detailed setup, see [SETUP.md](SETUP.md).

---

## 📚 Documentation

- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Tech stack recommendations and library selection
- **[SYSTEM_DESIGN.md](SYSTEM_DESIGN.md)** - High-level system design with Mermaid diagrams
- **[API.md](API.md)** - Complete REST API documentation with examples
- **[SETUP.md](SETUP.md)** - Detailed setup and deployment instructions
- **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - Folder organization and module breakdown

---

## 📋 API Quick Reference

### Authentication
```bash
# Register
POST /api/v1/auth/register

# Login
POST /api/v1/auth/login
```

### Analysis
```bash
# Submit image for analysis
POST /api/v1/analysis/submit

# Check status
GET /api/v1/analysis/{analysisId}

# Get history
GET /api/v1/analysis
```

### Reports & Submission
```bash
# Generate report
POST /api/v1/reports/generate/{analysisId}

# Submit to platform
POST /api/v1/reports/{reportId}/submit-to-platform
```

### Guardian Monitor
```bash
# Start monitoring
POST /api/v1/monitor/start

# Get results
GET /api/v1/monitor/{sessionId}
```

See [API.md](API.md) for complete documentation with cURL, JavaScript, and Python examples.

---

## 🔄 Development Workflow

### Project Phases

| Phase | Status | Description |
|-------|--------|-------------|
| **Phase 1** | ✅ Complete | Architecture & tech stack definition |
| **Phase 2** | 🔜 Upcoming | Backend API design & authentication |
| **Phase 3** | 🔜 Upcoming | Forensic engine integration |
| **Phase 4** | 🔜 Upcoming | Frontend dashboard development |
| **Phase 5** | 🔜 Upcoming | Social platform API integrations |

### Development Commands

```bash
# Development
npm run dev          # Start dev server with hot-reload
npm run build        # Build TypeScript
npm test             # Run tests
npm run lint         # Lint code
npm run format       # Format code

# Docker
npm run docker:build # Build Docker image
npm run docker:up    # Start all services
npm run docker:down  # Stop all services
```

---

## 🗄️ Database Schema

### PostgreSQL Tables
- **users** - User accounts & authentication
- **analysis** - Detection/analysis records
- **reports** - Forensic reports & submissions
- **audit_log** - Immutable audit trail
- **chain_of_custody** - Digital signature tracking
- **perceptual_hashes** - Guardian Monitor hash DB

### MongoDB Collections
- **forensicReports** - Detailed forensic analysis
- **detectionHistory** - Event timeline
- **monitoringEvents** - Guardian Monitor events

See [scripts/init.sql](scripts/init.sql) and [scripts/mongo-init.js](scripts/mongo-init.js).

---

## 🔐 Security Features

- **Authentication**: OAuth 2.0 + JWT tokens
- **Encryption**: TLS 1.3 (transit), AES-256 (at-rest)
- **Validation**: Joi schema validation + file type verification
- **Rate Limiting**: Token bucket algorithm
- **Audit Trail**: Immutable logs with digital signatures
- **GDPR/CCPA Compliant**: Data minimization & retention policies

---

## 📊 Performance Targets

| Metric | Target |
|--------|--------|
| Image Detection | < 5 seconds |
| Video Analysis | 1 hour → 30 min |
| API Reporting | < 2 seconds |
| System Uptime | 99.9% |
| Concurrent Users | 10,000+ |

---

## 🛠️ Deployment

### Local Development
```bash
docker-compose up -d
npm run dev
```

### Production
See [SETUP.md](SETUP.md) for production deployment checklist including:
- TLS/HTTPS configuration
- AWS S3 / GCS setup
- Database replication
- Monitoring & alerting
- CI/CD pipeline

---

## 📝 API Examples

### JavaScript
```javascript
const axios = require('axios');

const client = axios.create({
  baseURL: 'http://localhost:3000/api/v1'
});

// Submit analysis
const formData = new FormData();
formData.append('file', imageFile);
formData.append('type', 'image');

const response = await client.post('/analysis/submit', formData, {
  headers: { 'Authorization': `Bearer ${token}` }
});

console.log('Analysis ID:', response.data.analysisId);
```

### Python
```python
import requests

headers = {'Authorization': f'Bearer {token}'}

# Submit analysis
with open('image.jpg', 'rb') as f:
    files = {'file': f}
    response = requests.post(
        'http://localhost:3000/api/v1/analysis/submit',
        files=files,
        data={'type': 'image'},
        headers=headers
    )

print('Analysis ID:', response.json()['analysisId'])
```

See [API.md](API.md) for more examples.

---

## 🤝 Contributing

Contributions welcome! Please follow:
1. Create feature branch: `git checkout -b feature/feature-name`
2. Commit changes: `git commit -m 'Add feature'`
3. Push: `git push origin feature/feature-name`
4. Create Pull Request

---

## 📄 License

MIT License - See LICENSE file for details

---

## 👥 Team

**Digital Trust & Ownership Suite** - Building the future of digital integrity

---

## 📞 Support

- **Documentation**: See [SETUP.md](SETUP.md) and [API.md](API.md)
- **Issues**: GitHub Issues
- **Email**: support@digitaltrust-suite.com

---

## 🌟 Roadmap

- [ ] Phase 2: Backend API (Q1 2024)
- [ ] Phase 3: Forensic Engine (Q1 2024)
- [ ] Phase 4: React Dashboard (Q2 2024)
- [ ] Phase 5: Platform Integrations (Q2 2024)
- [ ] Multi-language support (Q3 2024)
- [ ] Mobile app (Q3 2024)
- [ ] Enterprise SLA features (Q4 2024)