# GitHub Codespaces Public URL Setup

## 🎯 Option 3: Direct Docker + Codespaces Port Forwarding

Since you're in **GitHub Codespaces**, you have a built-in public URL feature. This is the simplest approach!

---

## Method A: Automatic Port Forwarding (Easiest)

### Step 1: Start Backend
```bash
npm run dev
```

The backend starts on `http://localhost:3000`

### Step 2: Forward Port (VS Code)

**In VS Code terminal:**
1. Look at the bottom panel in VS Code
2. You should see a "**Ports**" tab
3. If not visible, click **"Ports"** or press `Ctrl+Shift+P` and search "Forward a Port"

### Step 3: Add Port 3000
- Click the "**+**" icon in the Ports panel
- Enter: `3000`
- Press Enter

### Step 4: Get Public URL
- Right-click on port 3000 in the Ports panel
- Select "**Open in Browser**" or "**Copy URL**"

**Your public URL appears!** 🎉

Example:
```
https://gracious-fishmonger-x5v9pqxxx.githubpreview.dev:3000
```

---

## Method B: Using Docker (More Isolated)

### Step 1: Start Backend with Docker
```bash
docker-compose -f docker-compose.simple.yml up
```

This starts the backend in a container on port 3000.

### Step 2: Forward Port 3000
Same as above:
1. Click "Ports" tab
2. Add port 3000
3. Copy the public URL

---

## Method C: Using VS Code Command

### Quick Way:
```bash
# Start backend
npm run dev

# Then in VS Code:
# Press Ctrl+Shift+P
# Type: "Codespaces: Forward Port"
# Enter port: 3000
```

---

## 🧪 Testing the Public URL

Once you have the URL (e.g., `https://gracious-fishmonger-x5v9pqxxx.githubpreview.dev:3000`):

```bash
# Test health check
curl https://YOUR_PUBLIC_URL/health

# Or just open in browser
open https://YOUR_PUBLIC_URL/health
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

## 📝 Step-by-Step (Visual Guide)

1. **Start backend in terminal:**
   ```bash
   npm run dev
   ```

2. **Look at VS Code bottom panel** - Find the "Ports" tab

3. **Click the "+" icon** to add a port

4. **Type "3000"** and press Enter

5. **Right-click port 3000** → Select "Copy URL"

6. **Paste and test** the URL in browser or terminal

---

## 🔗 Sharing the Public URL

Once you have it:

```
Public URL: https://gracious-fishmonger-x5v9pqxxx.githubpreview.dev:3000

Test it: https://gracious-fishmonger-x5v9pqxxx.githubpreview.dev:3000/health

Share with team: Share the URL directly - no password needed!
```

---

## ✅ Benefits of This Approach

- ✅ **No external services** - Uses Codespaces built-in
- ✅ **No signup needed** - Already part of GitHub
- ✅ **No password** - Direct HTTPS URL
- ✅ **Automatic SSL** - GitHub provides HTTPS
- ✅ **Easy sharing** - Just copy the URL
- ✅ **No rate limits** - It's your own server

---

## 🔒 Port Visibility Options

In the Ports panel, you can control who can access:

- **Public** - Anyone with the URL (recommended for testing)
- **Private** - Only you
- **Organization** - Only org members

**For testing:** Set to "Public"

---

## 📊 Available Endpoints

Once your URL is public:

```
GET  {PUBLIC_URL}/health              - Health check
GET  {PUBLIC_URL}/                    - API info
GET  {PUBLIC_URL}/api/v1/analysis     - List analyses
POST {PUBLIC_URL}/api/v1/analysis     - Submit analysis
GET  {PUBLIC_URL}/api/v1/guardian     - Guardian monitor
```

---

## 🆘 Troubleshooting

### Port not appearing in Ports panel?
1. Make sure backend is running: `npm run dev`
2. Check terminal output shows "Port 3000"
3. Click "Ports" tab at bottom of VS Code

### URL not working?
1. Check backend is running: `curl http://localhost:3000/health`
2. Verify port 3000 is forwarded
3. Try opening the port in browser first

### Port keeps closing?
1. Make sure backend process is running
2. Don't close the terminal running `npm run dev`
3. If crashed, run it again

### Permission denied?
- Port visibility might be set to "Private"
- Right-click port 3000 → Change visibility to "Public"

---

## 📌 Keep It Running

**Important:**
- Keep the terminal with `npm run dev` open
- Keep the VS Code port forward active
- URL only works while both are active

---

## 🎯 Example Full Flow

```bash
# Terminal 1: Start backend
cd /workspaces/gwc-project
npm run dev

# VS Code: 
# 1. Click "Ports" tab
# 2. Click "+" button  
# 3. Type "3000"
# 4. Right-click → Copy URL

# Terminal 2: Test
curl https://YOUR_COPIED_URL/health
```

---

## 💡 Pro Tips

1. **Bookmark the URL** - Save it for quick access
2. **Share with team** - GitHub Codespaces URL works for anyone with link
3. **Monitor requests** - Check terminal output to see API calls
4. **Auto-reload** - Backend auto-reloads on code changes (nodemon)

---

## Next Steps

1. ✅ Start backend: `npm run dev`
2. ✅ Forward port 3000
3. ✅ Copy public URL
4. ✅ Share and test!

🎉 You now have a public API endpoint!
