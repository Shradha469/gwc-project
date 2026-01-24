# Public URL Testing Guide

## Option 1: Using Local Tunnel (Recommended for Quick Testing)

### Quick Start
```bash
# Make the script executable
chmod +x generate-public-url.sh

# Run it
./generate-public-url.sh
```

This will:
1. Start the backend server (port 3000)
2. Start the frontend development server (port 3001)
3. Create public tunnels using localtunnel
4. Display the public URLs

**Output Example:**
```
✓ Backend API:
  https://gwc-backend-abc123.loca.lt

✓ Frontend UI:
  https://gwc-frontend-def456.loca.lt
```

### Key Features:
- ✅ No account required
- ✅ URLs are auto-generated
- ✅ Accessible from anywhere on the internet
- ⚠️ Free tier has bandwidth limits
- ⚠️ URLs are temporary (session-based)

---

## Option 2: Using ngrok (Better for Production)

### Setup
```bash
# Install ngrok
curl -s https://ngrok-agent.s3.amazonaws.com/ngrok.asc | sudo tee /etc/apt/trusted.gpg.d/ngrok.asc >/dev/null
echo "deb https://ngrok-agent.s3.amazonaws.com buster main" | sudo tee /etc/apt/sources.list.d/ngrok.list
sudo apt update && sudo apt install ngrok

# Alternatively with npm
npm install -g ngrok
```

### Create Tunnels
```bash
# Terminal 1: Start backend
npm run dev

# Terminal 2: Expose backend
ngrok http 3000

# Terminal 3: Expose frontend
ngrok http 3001
```

**Output:**
```
Session Status                online
Account                       <your-account>
Version                       2.3.41
Region                        us (United States)
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123xyz.ngrok.io -> localhost:3000
```

---

## Option 3: Using Docker + ngrok/localtunnel

### Start with Docker
```bash
# Build images
npm run docker:build

# Start services
npm run docker:up

# Check running services
docker ps

# Expose with localtunnel
npx localtunnel --port 3000 --subdomain api
npx localtunnel --port 3001 --subdomain ui
```

---

## Testing the APIs

### Health Check
```bash
curl https://YOUR_BACKEND_URL/api/health
```

### Analysis Endpoints
```bash
# List analyses
curl https://YOUR_BACKEND_URL/api/analysis

# Submit new analysis
curl -X POST https://YOUR_BACKEND_URL/api/analysis \
  -H "Content-Type: application/json" \
  -d '{"contentUrl": "https://example.com/image.jpg"}'

# Get specific analysis
curl https://YOUR_BACKEND_URL/api/analysis/analysis-id
```

### Guardian Endpoints
```bash
# List monitored content
curl https://YOUR_BACKEND_URL/api/guardian

# Create guardian watch
curl -X POST https://YOUR_BACKEND_URL/api/guardian \
  -H "Content-Type: application/json" \
  -d '{"contentHash": "hash123", "ownerEmail": "user@example.com"}'
```

---

## Accessing the Web UI

Simply open the **Frontend URL** in your browser:
```
https://YOUR_FRONTEND_URL
```

This gives you access to the **Guardian Monitor Dashboard**

---

## Troubleshooting

### Port Already in Use
```bash
# Check what's using port 3000
lsof -i :3000

# Kill process
kill -9 PID
```

### Backend Connection Error
Check that both services are running and the proxy is configured correctly in `vite.config.ts`

### Tunnel Connection Timeout
- Ensure your firewall allows outbound HTTPS connections
- Try a different tunneling service
- Check if the service has rate limits

---

## Environment Variables Needed

Create a `.env` file in the root:
```
# Database
DB_USER=admin
DB_PASSWORD=SecurePassword123
DB_NAME=digital_trust

# Redis
REDIS_PASSWORD=RedisPassword123

# MongoDB
MONGO_USER=admin
MONGO_PASSWORD=MongoPassword123
MONGO_DB=digital_trust

# API
PORT=3000
CORS_ORIGIN=http://localhost:3001,https://YOUR_FRONTEND_URL

# Optional: External Services
GOOGLE_CLOUD_PROJECT_ID=your-project
AWS_REGION=us-east-1
```

---

## Security Notes

⚠️ **Important:**
- Never share sensitive URLs publicly
- These URLs are temporary and session-based
- Set up authentication for production deployments
- Use environment variables for secrets
- Enable SSL/TLS verification in production
- Consider IP whitelisting for internal testing

---

## Performance Considerations

- 🚀 localtunnel: ~100-500 ms latency
- 🚀 ngrok: ~50-200 ms latency
- 🚀 Docker local: ~10-50 ms latency
- For production, use proper cloud hosting (AWS, Azure, GCP)

---

## Next Steps

1. Choose a tunneling option above
2. Run the startup command
3. Share the public URL for testing
4. Monitor using the dashboard
5. When done, press Ctrl+C to shut down

For detailed API documentation, see [API.md](API.md)
