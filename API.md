# Digital Trust & Ownership Suite - API Documentation

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication

All endpoints (except `/auth/register` and `/auth/login`) require a Bearer token:

```bash
Authorization: Bearer <JWT_TOKEN>
```

---

## Authentication Endpoints

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "password": "SecurePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "organization": "ACME Corp"
}
```

**Response** (201):
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "username": "username",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 86400
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Response** (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 86400,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "user"
  }
}
```

### Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Logout
```http
POST /auth/logout
Authorization: Bearer <JWT_TOKEN>
```

---

## Analysis Endpoints

### Submit Image/Video for Analysis

```http
POST /analysis/submit
Authorization: Bearer <JWT_TOKEN>
Content-Type: multipart/form-data

file: <binary-image-or-video>
type: "image" | "video" | "audio"
metadata: {
  "source_url": "https://example.com/image.jpg",
  "source_platform": "twitter|facebook|tiktok|youtube",
  "source_user_id": "12345",
  "tags": ["tag1", "tag2"]
}
```

**Response** (202 Accepted):
```json
{
  "jobId": "uuid",
  "analysisId": "uuid",
  "status": "pending",
  "message": "Analysis queued for processing",
  "estimatedTime": 300,
  "webhookUrl": "https://yourapi.com/webhook/analysis/uuid"
}
```

### Get Analysis Status
```http
GET /analysis/{analysisId}
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "fileName": "image.jpg",
  "fileHash": "sha256hash...",
  "uploadedAt": "2024-01-19T10:30:00Z",
  "status": "completed",
  "confidenceScore": 87.5,
  "isDeepfake": true,
  "deepfakeType": "face_swap",
  "processingTimeMs": 4500,
  "createdAt": "2024-01-19T10:30:00Z",
  "updatedAt": "2024-01-19T10:35:00Z",
  "forensicDetails": {
    "modelResults": {
      "xceptionNet": { "score": 0.92, "label": "fake", "confidence": 92 },
      "faceForensics": { "score": 0.88, "label": "fake", "confidence": 88 },
      "inceptionV3": { "score": 0.85, "label": "fake", "confidence": 85 }
    },
    "artifactAnalysis": {
      "compressionArtifacts": true,
      "frequencyAnomalies": ["0-50Hz", "200-300Hz"],
      "temporalInconsistencies": ["frame_blending", "lighting_mismatch"]
    }
  }
}
```

### Get User's Analysis History
```http
GET /analysis?page=1&limit=20&status=completed&sortBy=created_at&sortOrder=desc
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "fileName": "image.jpg",
      "status": "completed",
      "confidenceScore": 87.5,
      "isDeepfake": true,
      "createdAt": "2024-01-19T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

### Cancel Analysis
```http
DELETE /analysis/{analysisId}
Authorization: Bearer <JWT_TOKEN>
```

---

## Report Endpoints

### Generate Report for Analysis
```http
POST /reports/generate/{analysisId}
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "reportType": "forensic|legal|platform_submission",
  "includeChainOfCustody": true,
  "format": "json|pdf|xml"
}
```

**Response** (201):
```json
{
  "reportId": "uuid",
  "analysisId": "uuid",
  "reportType": "forensic",
  "status": "generated",
  "digitalSignature": "sig_hash...",
  "signatureTimestamp": "2024-01-19T10:35:00Z",
  "verificationStatus": "verified",
  "downloadUrl": "https://api.example.com/reports/uuid/download",
  "createdAt": "2024-01-19T10:35:00Z"
}
```

### Get Report
```http
GET /reports/{reportId}
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200):
```json
{
  "id": "uuid",
  "analysisId": "uuid",
  "reportType": "forensic",
  "content": {
    "summary": "...",
    "findings": "...",
    "confidence": 87.5,
    "recommendations": "..."
  },
  "digitalSignature": "sig_hash...",
  "verificationStatus": "verified",
  "chainOfCustody": [
    {
      "event": "report_generated",
      "timestamp": "2024-01-19T10:35:00Z",
      "actor": "system",
      "signature": "hash..."
    }
  ]
}
```

### Download Report
```http
GET /reports/{reportId}/download?format=pdf
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200 with PDF file)

### Submit Report to Platform
```http
POST /reports/{reportId}/submit-to-platform
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "platformName": "twitter|facebook|tiktok|youtube",
  "contentUrl": "https://platform.com/post/12345",
  "reportReason": "deepfake_media",
  "priority": "high|normal|low"
}
```

**Response** (202 Accepted):
```json
{
  "submissionId": "uuid",
  "reportId": "uuid",
  "platformName": "twitter",
  "status": "submitted",
  "externalReferenceId": "ext_ref_123",
  "submittedAt": "2024-01-19T10:36:00Z",
  "expectedResponseTime": 3600
}
```

### Get Submission Status
```http
GET /reports/{reportId}/submission-status
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200):
```json
{
  "submissionId": "uuid",
  "reportId": "uuid",
  "platformName": "twitter",
  "status": "accepted",
  "platformResponse": {
    "statusCode": 200,
    "message": "Content removal in progress",
    "actionTimeline": "24-48 hours"
  },
  "submittedAt": "2024-01-19T10:36:00Z",
  "responseReceivedAt": "2024-01-19T11:00:00Z"
}
```

---

## Guardian Monitor Endpoints

### Start Content Monitoring
```http
POST /monitor/start
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "analysisId": "uuid",
  "platforms": ["twitter", "facebook", "tiktok"],
  "keywords": ["original_creator", "deepfake"],
  "monitors": {
    "perceptualHash": true,
    "reverseImageSearch": true,
    "urlTracking": true
  },
  "alertThreshold": 0.85
}
```

**Response** (202 Accepted):
```json
{
  "monitoringSessionId": "uuid",
  "analysisId": "uuid",
  "status": "active",
  "platforms": ["twitter", "facebook", "tiktok"],
  "startedAt": "2024-01-19T10:36:00Z",
  "estimatedCoveragePercentage": 95
}
```

### Get Monitoring Results
```http
GET /monitor/{monitoringSessionId}
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200):
```json
{
  "sessionId": "uuid",
  "analysisId": "uuid",
  "status": "active",
  "matches": [
    {
      "matchId": "uuid",
      "platform": "twitter",
      "contentUrl": "https://twitter.com/user/status/123",
      "similarityScore": 0.92,
      "foundAt": "2024-01-19T11:00:00Z",
      "severity": "high",
      "thumbnail": "data:image/jpeg;base64,..."
    }
  ],
  "statistics": {
    "totalMatches": 5,
    "highSeverityMatches": 2,
    "platformBreakdown": {
      "twitter": 3,
      "facebook": 2
    }
  }
}
```

### Stop Monitoring
```http
POST /monitor/{monitoringSessionId}/stop
Authorization: Bearer <JWT_TOKEN>
```

---

## User Profile Endpoints

### Get User Profile
```http
GET /users/profile
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200):
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "username": "username",
  "firstName": "John",
  "lastName": "Doe",
  "organization": "ACME Corp",
  "role": "user",
  "avatar": "https://api.example.com/avatars/uuid.jpg",
  "createdAt": "2024-01-19T10:00:00Z"
}
```

### Update User Profile
```http
PATCH /users/profile
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "organization": "ACME Corp",
  "avatar": "<base64-image>"
}
```

### Add Platform Credentials
```http
POST /users/credentials
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "platformName": "twitter",
  "apiKey": "...",
  "apiSecret": "...",
  "accessToken": "...",
  "refreshToken": "..."
}
```

**Response** (201):
```json
{
  "credentialId": "uuid",
  "platformName": "twitter",
  "verified": false,
  "createdAt": "2024-01-19T10:36:00Z"
}
```

### List Platform Credentials
```http
GET /users/credentials
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200):
```json
{
  "credentials": [
    {
      "id": "uuid",
      "platformName": "twitter",
      "verified": true,
      "verifiedAt": "2024-01-19T10:40:00Z",
      "createdAt": "2024-01-19T10:36:00Z"
    }
  ]
}
```

---

## Admin Endpoints

### Dashboard Analytics
```http
GET /admin/analytics?period=month&metrics=all
Authorization: Bearer <JWT_TOKEN>
```

**Response** (200):
```json
{
  "period": "month",
  "statistics": {
    "totalAnalysis": 1250,
    "deepfakesDetected": 342,
    "avgConfidenceScore": 87.5,
    "successRate": 99.2,
    "platformSubmissions": 156,
    "avgProcessingTime": 4.5
  },
  "charts": {
    "analysisOverTime": [...],
    "deepfakeTypeDistribution": [...],
    "platformBreakdown": [...]
  }
}
```

### User Management
```http
GET /admin/users?page=1&limit=50&role=analyst&sort=created_at
Authorization: Bearer <JWT_TOKEN>
```

### Audit Log
```http
GET /admin/audit-log?page=1&limit=100&action=all&timerange=week
Authorization: Bearer <JWT_TOKEN>
```

---

## Webhook Integration

### Register Webhook
```http
POST /webhooks/register
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "url": "https://yourapp.com/webhook/analysis",
  "events": ["analysis.completed", "monitor.match_found"],
  "active": true
}
```

### Webhook Payload Example
```json
{
  "eventType": "analysis.completed",
  "timestamp": "2024-01-19T10:35:00Z",
  "data": {
    "analysisId": "uuid",
    "confidenceScore": 87.5,
    "isDeepfake": true,
    "deepfakeType": "face_swap"
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "VALIDATION_ERROR",
  "message": "Invalid request parameters",
  "details": {
    "file": "File size exceeds 500MB limit"
  }
}
```

### 401 Unauthorized
```json
{
  "error": "UNAUTHORIZED",
  "message": "Invalid or expired token"
}
```

### 403 Forbidden
```json
{
  "error": "FORBIDDEN",
  "message": "Insufficient permissions for this action"
}
```

### 429 Too Many Requests
```json
{
  "error": "RATE_LIMITED",
  "message": "Too many requests. Try again in 60 seconds",
  "retryAfter": 60
}
```

### 500 Internal Server Error
```json
{
  "error": "INTERNAL_ERROR",
  "message": "An unexpected error occurred",
  "requestId": "req_uuid",
  "timestamp": "2024-01-19T10:35:00Z"
}
```

---

## Rate Limiting

- Default: 100 requests per 15 minutes per user
- Headers returned:
  - `X-RateLimit-Limit`: 100
  - `X-RateLimit-Remaining`: 87
  - `X-RateLimit-Reset`: 1705664400 (Unix timestamp)

---

## Pagination

All list endpoints support:
- `page` (default: 1)
- `limit` (default: 20, max: 100)
- `sortBy` (field name)
- `sortOrder` (asc, desc)

---

## Field Reference

### Analysis Types
- `image` - Still image (JPG, PNG, GIF)
- `video` - Video file (MP4, AVI, MOV)
- `audio` - Audio file (MP3, WAV, AAC)

### Processing Status
- `pending` - Queued for processing
- `processing` - Currently being analyzed
- `completed` - Analysis finished
- `failed` - Analysis failed

### Deepfake Types
- `face_swap` - Face replacement
- `lip_sync` - Lip-synced audio-video mismatch
- `voice_conversion` - Synthetic voice generation
- `full_body` - Complete body generation
- `unknown` - Type cannot be determined

### Severity Levels
- `low` - Minor concern
- `medium` - Moderate concern
- `high` - Serious concern
- `critical` - Immediate action required

---

## Code Examples

### JavaScript/Node.js
```javascript
const axios = require('axios');

const client = axios.create({
  baseURL: 'http://localhost:3000/api/v1'
});

// Set token
client.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// Submit analysis
const formData = new FormData();
formData.append('file', fileInput.files[0]);
formData.append('type', 'image');

const response = await client.post('/analysis/submit', formData);
console.log('Analysis ID:', response.data.analysisId);
```

### Python
```python
import requests

BASE_URL = 'http://localhost:3000/api/v1'
headers = {'Authorization': f'Bearer {token}'}

# Submit analysis
files = {'file': open('image.jpg', 'rb')}
data = {'type': 'image'}
response = requests.post(
    f'{BASE_URL}/analysis/submit',
    files=files,
    data=data,
    headers=headers
)
print('Analysis ID:', response.json()['analysisId'])

# Get status
analysis_id = response.json()['analysisId']
status_response = requests.get(
    f'{BASE_URL}/analysis/{analysis_id}',
    headers=headers
)
print('Status:', status_response.json()['status'])
```

### cURL
```bash
# Login
LOGIN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}')
TOKEN=$(echo $LOGIN | jq -r '.token')

# Submit analysis
curl -X POST http://localhost:3000/api/v1/analysis/submit \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@image.jpg" \
  -F "type=image"
```

---

## WebSocket Events

Connect to: `ws://localhost:3000/socket.io`

### Subscribe to Analysis Progress
```javascript
socket.on('analysis:progress', (data) => {
  console.log('Progress:', data.percentage);
  console.log('Status:', data.status);
});

socket.on('analysis:completed', (data) => {
  console.log('Confidence:', data.confidenceScore);
  console.log('Is Deepfake:', data.isDeepfake);
});
```

### Subscribe to Monitor Alerts
```javascript
socket.on('monitor:match_found', (data) => {
  console.log('URL:', data.contentUrl);
  console.log('Similarity:', data.similarityScore);
  console.log('Platform:', data.platform);
});
```

---

## Version History

| Version | Date | Notes |
|---------|------|-------|
| v1.0.0 | 2024-01-19 | Initial Phase 1 release |

---

For more details on setup and deployment, see [SETUP.md](SETUP.md).
