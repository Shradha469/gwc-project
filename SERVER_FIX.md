# Quick Fix - Server Crash Issue

## Problem
The backend crashes with: `[nodemon] app crashed - waiting for file changes before starting...`

## Root Cause
The full server (`src/index.ts`) tries to connect to multiple services (PostgreSQL, Redis, MongoDB) that aren't running, causing it to crash.

---

## Solution ✅

### Option 1: Use Minimal Server (Recommended for Testing)

The minimal server runs without external dependencies and is perfect for testing the public URL tunnel.

```bash
npm run dev
```

This starts a lightweight server on port 3000 with:
- ✅ Health check endpoint
- ✅ Mock API endpoints  
- ✅ CORS enabled
- ✅ Ready to tunnel publicly

---

### Option 2: Use Full Server (Requires Docker)

If you need the complete functionality with databases:

```bash
# Start all services with Docker
npm run docker:up

# In another terminal, start full backend
npm run dev:full
```

This requires:
- Docker & Docker Compose running
- All services fully initialized (takes ~30 seconds)

---

### Option 3: Start Databases Only

If you want the full server with only some services:

```bash
# Start just PostgreSQL and Redis
docker-compose up postgres redis -d

# Start the backend
npm run dev:full
```

---

## Testing the Server

### Quick Test
```bash
# Check if server is running
curl http://localhost:3000/health

# Expected response:
# {
#   "status": "ok",
#   "timestamp": "...",
#   "service": "Digital Trust - Backend API",
#   "version": "1.0.0",
#   "environment": "development"
# }
```

### Available Endpoints (Minimal Server)
```
GET  /                    - Root endpoint
GET  /health              - Health check
GET  /api/v1/analysis     - List analyses
POST /api/v1/analysis     - Submit analysis
GET  /api/v1/guardian     - List monitors
```

---

## Creating Public URL (Now Works!)

```bash
# Terminal 1: Start server (now working!)
npm run dev

# Terminal 2: Create tunnel
npx localtunnel --port 3000
```

You'll get:
```
your url is: https://xxxxxxxx.loca.lt
```

Share this URL with your team!

---

## Key Files Modified

1. **[server-minimal.ts](server-minimal.ts)** - New minimal server that works without dependencies
2. **[.env](.env)** - Environment variables configured
3. **[package.json](package.json)** - New npm scripts added

---

## Environment Variables

If you need to customize, edit [.env](.env):

```env
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3001,http://localhost:5173
```

---

## Switching Back to Full Server

When you have all services running:

```bash
npm run dev:full
```

Or use the legacy alias:

```bash
npm run dev:legacy
```

---

## Next Steps

1. Run `npm run dev` ✅
2. Create tunnel with localtunnel ✅
3. Share public URL with team ✅
4. Test endpoints via curl or Postman ✅

For more details, see [PUBLIC_URL_GUIDE.md](PUBLIC_URL_GUIDE.md) and [TROUBLESHOOTING_URLS.md](TROUBLESHOOTING_URLS.md)
