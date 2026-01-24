# Quick Start - Content Protector & Deepfake Detection

## 🚀 Start the Application

### Terminal 1: Start Backend
```bash
cd /workspaces/gwc-project
npm run dev:backend
```

Expected output:
```
╔════════════════════════════════════════════════════╗
║   Digital Trust & Ownership Suite - Backend API    ║
║   Version: 1.0.0                                   ║
║   Environment: development                         ║
║   Port: 3000                                       ║
╚════════════════════════════════════════════════════╝

Server is running on http://localhost:3000
Health check: http://localhost:3000/health
```

### Terminal 2: Start Frontend
```bash
cd /workspaces/gwc-project
npm run dev
```

Expected output:
```
VITE v5.0.0  ready in 123 ms

➜  Local:   http://localhost:3001/
➜  press h to show help
```

### Open in Browser
- **Local:** http://localhost:3001
- **Codespaces:** Forward port 3001 and copy the public URL

---

## 📱 Mobile Testing

### Option 1: Browser DevTools
1. Open http://localhost:3001
2. Press F12 to open DevTools
3. Click device icon (top-left)
4. Select mobile device preset
5. Resize and test responsiveness

### Option 2: Physical Device
1. Get Codespaces URL for port 3001
2. QR code or direct link
3. Open on phone browser
4. Add to home screen for PWA experience

### Option 3: Local Network
1. Find your machine's IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. On phone, visit: `http://<YOUR_IP>:3001`
3. Test touch interactions

---

## 🎯 Feature Testing

### Content Protector Tab

#### Test 1: File Upload
```
1. Click upload area
2. Select a file (PDF, Word, or Image)
3. Verify file info displays
4. Click "Search Content"
5. Wait for mock results (2 seconds)
```

#### Test 2: View Results
```
1. Upload triggers search
2. Should see 3 mock results OR "Content Protected" message
3. Each result shows:
   - Title
   - URL
   - Match percentage
   - Progress bar
   - [View Source] button
   - [Report] button
```

#### Test 3: Report Violation
```
1. Click [Report] on any result
2. Toast notification appears
3. Message: "Domain owner has been notified..."
4. Toast disappears after 3 seconds
```

#### Test 4: Reset
```
1. Click [Reset] button
2. Form clears
3. Can upload new file
```

---

### Deepfake Detection Tab

#### Test 1: Image Upload
```
1. Click upload area
2. Select an image (JPG/PNG)
3. Preview displays
4. File info shows
5. Click "Analyze"
```

#### Test 2: View Results
```
1. Upload triggers analysis
2. Should see detection result (authentic/deepfake)
3. Confidence score displays
4. Model scores show with progress bars:
   - XceptionNet
   - InceptionV3
   - FaceForensics++
```

#### Test 3: Track My Status
```
1. Click [Track My Status] button
2. Timeline modal opens
3. Shows 4 events:
   - Content Detected (✓ green)
   - Legal Notice Sent (✓ green)
   - Under Review (🔄 blue)
   - Takedown Expected (pending)
4. Click ✕ to close modal
```

#### Test 4: Analyze Another
```
1. Click [Analyze Another Image]
2. Form resets
3. Can upload new image
```

---

## 🛠️ Troubleshooting

### Port Already in Use
```bash
# Kill existing process
lsof -i :3000 | grep -v COMMAND | awk '{print $2}' | xargs kill -9
lsof -i :3001 | grep -v COMMAND | awk '{print $2}' | xargs kill -9
```

### Frontend Not Loading
```bash
# Verify Vite is running
npm run dev

# Check no errors in console (F12)
# Clear browser cache: Ctrl+Shift+Delete
```

### API Not Responding
```bash
# Test backend
curl http://localhost:3000/health

# Should return JSON with status
```

### Nodemon Keeps Crashing
```bash
# Check for syntax errors
node -c server-backend.mjs

# Restart with clean state
npm run dev:backend
```

---

## 📊 API Endpoints

### Content Protector (Mock)
```
POST /api/v1/content/search
  Input: file upload
  Output: search results or "protected" message
```

### Deepfake Detection
```
POST /api/v1/analysis/deepfake-detect
  Input: image file
  Output: {
    is_deepfake: boolean,
    confidence_score: number,
    model_results: {
      xception: number,
      inception: number,
      faceforensics: number
    }
  }
```

---

## 🎨 UI Components

### Content Protector Page
- ✅ Blue/Indigo gradient background
- ✅ Shield icon in header
- ✅ File upload with drag-drop
- ✅ Results cards with match percentages
- ✅ Report buttons with notifications
- ✅ Mobile-responsive grid
- ✅ Toast notifications

### Deepfake Detection Page
- ✅ Dark slate background
- ✅ Image upload preview
- ✅ Model score cards
- ✅ Timeline modal with icons
- ✅ Status tracking button
- ✅ Info cards at bottom
- ✅ Mobile-responsive layout

### Navigation
- ✅ Sticky header
- ✅ Tab switching
- ✅ Active state highlighting
- ✅ Mobile-friendly buttons
- ✅ Logo with icon

---

## 📋 File Structure

```
/workspaces/gwc-project/
├── src/
│   ├── App.tsx                          (Main app with navigation)
│   ├── pages/
│   │   ├── ContentProtectorPage.tsx     (NEW - File upload & search)
│   │   ├── DeepfakeDetectionPage.tsx    (UPDATED - With timeline)
│   │   └── GuardianMonitorPage.tsx      (Legacy - not used)
│   ├── components/
│   │   └── GuardianMonitorDashboard.tsx (Legacy - not used)
│   └── ...
├── server-backend.mjs                   (Express backend)
├── nodemon.json                         (Nodemon config)
├── package.json                         (Dependencies)
├── tailwind.config.js                   (Tailwind theme)
└── vite.config.ts                       (Vite config)
```

---

## 🔄 Development Workflow

1. **Edit Frontend:**
   ```bash
   # Automatic hot-reload on save
   # No need to refresh browser
   ```

2. **Edit Backend:**
   ```bash
   # Nodemon watches server-backend.mjs
   # Auto-restarts on save
   # No need to restart npm
   ```

3. **Test Changes:**
   ```bash
   # Open browser DevTools (F12)
   # Check Console for errors
   # Test in mobile view
   ```

4. **Commit Changes:**
   ```bash
   git add .
   git commit -m "Updated UI for mobile"
   git push
   ```

---

## ✨ Next Steps

1. **Deploy to Production:**
   - Build: `npm run build`
   - Deploy to Vercel, Netlify, or similar

2. **Connect Real APIs:**
   - Replace mock web search with real API
   - Connect to forensic engine

3. **Add Authentication:**
   - User login/signup
   - Save search history
   - Track reports

4. **Mobile App:**
   - React Native version
   - App Store / Google Play
   - Push notifications

---

## 📞 Support

For issues or questions:
1. Check console errors (F12)
2. Verify both servers running
3. Clear browser cache
4. Try fresh terminal
5. Restart VS Code

Good luck! 🚀
