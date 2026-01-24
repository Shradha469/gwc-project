# Troubleshooting Public URL Generation

## If the script is stuck...

### 1. **Kill the stuck process** (in another terminal)
```bash
# Find and kill stuck processes
ps aux | grep generate-public-url
ps aux | grep node
ps aux | grep npm

# Kill specific PID
kill -9 <PID>
```

---

## Quick Manual Setup (More Reliable)

### Terminal 1: Start Backend
```bash
cd /workspaces/gwc-project
npm run dev
```
✓ Wait until you see: `Server running on port 3000`

### Terminal 2: Create Backend Tunnel
```bash
npx localtunnel --port 3000
```

You'll see something like:
```
your url is: https://xxxxxxxx.loca.lt
```

**Copy this URL** - this is your Backend API URL

---

## Using ngrok (More Reliable Alternative)

### Install ngrok
```bash
npm install -g ngrok
```

Or with curl:
```bash
curl -s https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-amd64.zip -o /tmp/ngrok.zip
unzip -o /tmp/ngrok.zip -d /tmp/
sudo mv /tmp/ngrok /usr/local/bin/
chmod +x /usr/local/bin/ngrok
```

### Create Tunnel with ngrok
```bash
# In a new terminal (backend should still be running)
ngrok http 3000
```

You'll see:
```
Forwarding   https://abcd1234.ngrok.io -> http://localhost:3000
```

---

## Common Issues

### Issue: "localtunnel: command not found"
```bash
# Solution: Use npx (npm package executor)
npx localtunnel --port 3000
```

### Issue: "Port 3000 is already in use"
```bash
# Find what's using port 3000
lsof -i :3000

# Kill it
kill -9 <PID>
```

### Issue: "npm: command not found"
```bash
# You need Node.js installed
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Issue: Tunnel keeps disconnecting
- Your terminal lost connection
- Network timeout
- **Solution:** Restart the tunnel command

---

## Testing the Connection

Once you have the tunnel URL:

```bash
# Test 1: Health check
curl https://YOUR_TUNNEL_URL/api/health

# Test 2: List analyses
curl https://YOUR_TUNNEL_URL/api/analysis

# Test 3: Open in browser
open https://YOUR_TUNNEL_URL  # macOS
xdg-open https://YOUR_TUNNEL_URL  # Linux
start https://YOUR_TUNNEL_URL  # Windows
```

---

## For Frontend (Port 3001)

If you also want to expose the frontend separately:

```bash
# Terminal 3
npx localtunnel --port 3001
```

This gives you the **Frontend UI URL**

---

## Environment Check

Run this to verify everything is installed:

```bash
echo "=== System Check ==="
echo "Node: $(node -v)"
echo "npm: $(npm -v)"
echo "Port 3000 available: $(! lsof -i :3000 && echo 'YES' || echo 'NO')"
echo "curl: $(command -v curl && echo 'YES' || echo 'NO')"
echo "Backend running: $(curl -s http://localhost:3000/api/health > /dev/null && echo 'YES' || echo 'NO')"
```

---

## Still Stuck?

1. **Kill everything:**
   ```bash
   pkill -f "npm run dev"
   pkill -f "localtunnel"
   pkill -f "node"
   ```

2. **Start fresh:**
   ```bash
   npm install
   npm run dev
   ```

3. **In new terminal:**
   ```bash
   npx localtunnel --port 3000 --print-requests
   ```

The `--print-requests` flag shows you all incoming requests for debugging.

---

## Working URLs Format

- **Backend API:** `https://xxxxxxxx.loca.lt` or `https://xxxxx.ngrok.io`
- **Frontend UI:** `https://xxxxxxxx.loca.lt` (port 3001 tunnel)

You can now:
- ✅ Share the URL with others
- ✅ Test API endpoints with curl/Postman
- ✅ Open in browser to use the Dashboard
- ✅ It stays active as long as terminal is open
