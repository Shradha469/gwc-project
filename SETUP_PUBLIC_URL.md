# Public URL Setup - Complete Guide

## ⚡ Fastest Way (No Password Issues)

### Step 1: Install ngrok (one-time only)
```bash
npm install -g ngrok
```

Or if npm not available:
```bash
curl -s https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-amd64.zip -o /tmp/ngrok.zip
unzip /tmp/ngrok.zip -d /usr/local/bin/
```

### Step 2: Start backend (Terminal 1)
```bash
cd /workspaces/gwc-project
npm run dev
```

Wait for output:
```
╔════════════════════════════════════════════════════╗
║   Digital Trust & Ownership Suite - Backend API    ║
║   Port: 3000                                       ║
╚════════════════════════════════════════════════════╝
```

### Step 3: Create tunnel (Terminal 2)
```bash
ngrok http 3000
```

### Step 4: Copy the public URL
You'll see:
```
Forwarding   https://abcd1234.ngrok.io -> http://localhost:3000
```

**The public URL is: `https://abcd1234.ngrok.io`** ← Use this!

---

## ✅ Testing the URL

```bash
# Test from terminal 3
curl https://YOUR_PUBLIC_URL/health

# Or open in browser
open https://YOUR_PUBLIC_URL  # macOS
xdg-open https://YOUR_PUBLIC_URL  # Linux
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-01-19T...",
  "service": "Digital Trust - Backend API",
  "version": "1.0.0",
  "environment": "development"
}
```

---

## 🔗 Endpoints Available

- `GET  https://YOUR_URL/` - API info
- `GET  https://YOUR_URL/health` - Health check
- `GET  https://YOUR_URL/api/v1/analysis` - List analyses
- `POST https://YOUR_URL/api/v1/analysis` - Submit analysis
- `GET  https://YOUR_URL/api/v1/guardian` - List monitors

---

## 🚀 Example Requests

### Health Check
```bash
curl https://YOUR_PUBLIC_URL/health
```

### Get Analyses
```bash
curl https://YOUR_PUBLIC_URL/api/v1/analysis
```

### Submit Analysis
```bash
curl -X POST https://YOUR_PUBLIC_URL/api/v1/analysis \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

### Using Postman
1. Open Postman
2. New Request
3. Method: GET
4. URL: `https://YOUR_PUBLIC_URL/health`
5. Send

---

## 🆘 Troubleshooting

### ngrok not installed
```bash
npm install -g ngrok
```

### Port 3000 already in use
```bash
# Find and kill the process
lsof -i :3000
kill -9 <PID>

# Then restart
npm run dev
```

### Backend not starting
```bash
# Check for errors
npm run dev

# If you see the full output, look for errors at the bottom
```

### Tunnel URL not working
1. Make sure backend is running: `curl http://localhost:3000/health`
2. Make sure ngrok tunnel is active (check terminal)
3. Try the exact URL from ngrok output

### ngrok says "Connection refused"
- Backend must be running first!
- Make sure it's on port 3000
- Check: `curl http://localhost:3000/health`

---

## 📝 Automated Setup Script

I've created a script that does everything for you:

```bash
bash simple-tunnel.sh
```

This will:
1. ✅ Check if ngrok is installed
2. ✅ Verify backend is running
3. ✅ Create the tunnel
4. ✅ Show you the public URL

---

## 🔄 Keep It Running

**Important:** Keep both terminals open:
- Terminal 1: `npm run dev` running
- Terminal 2: `ngrok http 3000` running

If either closes, the public URL stops working!

---

## 💾 Saving the URL

Once you have your public URL (e.g., `https://abcd1234.ngrok.io`):

1. **Share it with your team:**
   ```
   Our testing URL: https://abcd1234.ngrok.io
   ```

2. **Add to environment file:**
   ```bash
   echo "PUBLIC_URL=https://abcd1234.ngrok.io" >> .env
   ```

3. **Use in API requests:**
   ```bash
   BASE_URL="https://abcd1234.ngrok.io"
   curl $BASE_URL/health
   ```

---

## 🎯 What You Can Now Do

- ✅ Test API endpoints from anywhere
- ✅ Share the URL with team members
- ✅ Use with Postman/Insomnia
- ✅ Test from different networks
- ✅ Monitor requests in ngrok dashboard

---

## Advanced: ngrok Dashboard

While ngrok is running, open:
```
http://localhost:4040
```

This shows:
- All requests/responses
- Request details
- Replay requests
- Real-time monitoring

---

## Switching Between Services

### localtunnel (no password version)
```bash
npx localtunnel --port 3000 --local-host 127.0.0.1
```

### ngrok (recommended)
```bash
ngrok http 3000
```

### Cloudflare Tunnel (advanced)
```bash
npm install -g @cloudflare/wrangler
wrangler tunnel create my-tunnel
wrangler tunnel route http://localhost:3000
```

---

## Need Help?

If still having issues:
1. Confirm backend is running: `curl http://localhost:3000/health`
2. Try ngrok: `ngrok http 3000`
3. Check ngrok dashboard: `localhost:4040`
4. Look at real-time logs in ngrok terminal

🎉 Once you see the forwarding URL, you're good to go!
