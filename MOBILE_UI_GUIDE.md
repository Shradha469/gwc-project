# Mobile UI Guide - Content Protector & Deepfake Detection

## 📱 How the App Works

### Screen 1: Navigation Header (Always Visible)
```
┌─────────────────────────────────────┐
│ 🛡️ Digital Trust Suite             │
│  [Protector] [Deepfake] (tabs)    │
└─────────────────────────────────────┘
```

---

## 🛡️ TAB 1: CONTENT PROTECTOR

### Screen Layout
```
┌─────────────────────────────────────┐
│      Content Protector              │
│    Protect your content              │
├─────────────────────────────────────┤
│  UPLOAD YOUR CONTENT                │
│  ┌──────────────────────────────┐   │
│  │   Click to upload            │   │
│  │ Word, PDF, Image (Max 50MB)  │   │
│  └──────────────────────────────┘   │
│                                      │
│  [Search Content]  [Reset]          │
└─────────────────────────────────────┘
```

### State 1: File Selected
```
┌─────────────────────────────────────┐
│      📄 document.pdf                │
│      2.45 MB                        │
│                                      │
│  [Search Content]  [Reset]          │
└─────────────────────────────────────┘
```

### State 2: Results Found
```
┌─────────────────────────────────────┐
│  ⚠️ Possible Matches (3)            │
├─────────────────────────────────────┤
│  Similar Content Found        85%   │
│  ▓▓▓▓▓▓▓▓░░                         │
│  https://example-site.com/...      │
│  [View Source] [Report]             │
├─────────────────────────────────────┤
│  Matching Article            72%    │
│  ▓▓▓▓▓▓░░░░                         │
│  https://similar-domain.com/...    │
│  [View Source] [Report]             │
├─────────────────────────────────────┤
│  Related Content             65%    │
│  ▓▓▓▓▓░░░░░                         │
│  https://another-site.com/...      │
│  [View Source] [Report]             │
└─────────────────────────────────────┘
```

### State 3: No Matches Found
```
┌─────────────────────────────────────┐
│           ✓                         │
│    CONTENT PROTECTED                │
│                                     │
│  Your content is safe!              │
│  No unauthorized copies found       │
│                                     │
│  [Check Another File]               │
└─────────────────────────────────────┘
```

### State 4: Report Notification
```
┌─────────────────────────────────────┐
│ ✓ Violation Reported               │
│   Domain owner has been notified    │
│   of the possible violation.        │
└─────────────────────────────────────┘
(Toast notification - appears for 3 seconds)
```

---

## ⚡ TAB 2: DEEPFAKE DETECTION

### Screen Layout
```
┌─────────────────────────────────────┐
│    Deepfake Detection               │
│  Upload an image to analyze          │
├─────────────────────────────────────┤
│  UPLOAD IMAGE                       │
│  ┌──────────────────────────────┐   │
│  │   Click to upload            │   │
│  │ PNG, JPEG up to 50MB         │   │
│  └──────────────────────────────┘   │
│                                      │
│  [Analyze]  [Reset]                 │
├─────────────────────────────────────┤
│                                      │
│  [Track My Status]                  │
└─────────────────────────────────────┘
```

### State 1: Image Preview
```
┌─────────────────────────────────────┐
│  IMAGE PREVIEW                      │
│  ┌──────────────────────────────┐   │
│  │                              │   │
│  │     [Image Shows Here]       │   │
│  │                              │   │
│  └──────────────────────────────┘   │
└─────────────────────────────────────┘
```

### State 2: Analysis Results (Deepfake Detected)
```
┌─────────────────────────────────────┐
│  ⚠️ Likely Deepfake Detected        │
│  Confidence: 78.5%                  │
│  Type: Face Swap                    │
├─────────────────────────────────────┤
│  MODEL ANALYSIS                     │
│  XceptionNet      72.3%             │
│  ▓▓▓▓▓▓▓░░                          │
│                                      │
│  InceptionV3      81.2%             │
│  ▓▓▓▓▓▓▓▓░                          │
│                                      │
│  FaceForensics++  82.1%             │
│  ▓▓▓▓▓▓▓▓░                          │
├─────────────────────────────────────┤
│  [Analyze Another Image]            │
└─────────────────────────────────────┘
```

### State 3: Authentic Content
```
┌─────────────────────────────────────┐
│  ✓ Authentic Content Detected       │
│  Confidence: 92.5%                  │
├─────────────────────────────────────┤
│  MODEL ANALYSIS                     │
│  (model scores showing authenticity)│
├─────────────────────────────────────┤
│  [Analyze Another Image]            │
└─────────────────────────────────────┘
```

### State 4: Timeline Modal (Opened when "Track My Status" clicked)
```
┌─────────────────────────────────────┐
│  Legal Process Timeline         ✕   │
├─────────────────────────────────────┤
│  🛡️ Content Detected          ✓    │
│     Suspicious deepfake identified  │
│     Jan 19, 2026 - 2:30 PM          │
│     ───                             │
│                                      │
│  📄 Legal Notice Sent         ✓    │
│     DMCA notice issued              │
│     Jan 19, 2026 - 3:15 PM          │
│     ───                             │
│                                      │
│  ⏱️  Under Review            🔄    │
│     Legal team reviewing            │
│     In Progress                      │
│     ───                             │
│                                      │
│  ✓ Takedown Expected                │
│    Content removal expected          │
│    Pending                           │
└─────────────────────────────────────┘
```

---

## 🎨 Colors Used

### Content Protector
- **Background:** Light Blue Gradient (#EFF6FF → #F3F0FF)
- **Primary Buttons:** Blue (#0EA5E9)
- **Success:** Green (#22C55E)
- **Warning/Match:** Orange (#F59E0B)
- **Report Button:** Red (#EF4444)
- **Cards:** White with subtle borders

### Deepfake Detection
- **Background:** Dark Slate Gradient (#1E293B → #0F172A)
- **Primary Buttons:** Blue (#0EA5E9)
- **Deepfake Alert:** Red Background (#7F1D1D)
- **Authentic Alert:** Green Background (#15803D)
- **Cards:** Dark slate with borders

---

## 📱 Mobile Responsiveness

### Phone (320px - 640px)
- Single column layout
- Full-width buttons
- Stacked navigation
- Larger touch targets
- Simplified visualizations

### Tablet (641px - 1024px)
- Two column layouts where applicable
- Side-by-side components
- Horizontal navigation

### Desktop (1025px+)
- Three column layouts
- Expanded components
- Full feature display

---

## 🎯 User Interactions

### Content Protector Workflow
1. **Upload:** Click area or select file
2. **Search:** Click button to initiate web search
3. **Report:** Click report button on any match
4. **Notification:** Toast appears for 3 seconds
5. **Continue:** Click "Check Another File" or reset

### Deepfake Detection Workflow
1. **Upload:** Click area or select image
2. **Analyze:** Click button to send to forensic engine
3. **View Results:** See confidence scores and model breakdown
4. **Track Status:** Click "Track My Status" to see timeline
5. **Continue:** Click "Analyze Another Image" or reset

---

## ✨ Key Features

### Content Protector
✅ Upload Word, PDF, Images
✅ Web search for copied content
✅ Match percentage visualization
✅ Direct URL access
✅ Violation reporting
✅ Domain owner notification
✅ Mobile-optimized UI
✅ Professional color scheme

### Deepfake Detection
✅ Image upload and preview
✅ Multi-model ensemble analysis
✅ Confidence scoring
✅ Individual model results
✅ Legal timeline tracking
✅ Status progress visualization
✅ Processing metrics
✅ Dark theme UI

---

## 📲 Save as Web App

On mobile, users can:
1. Open in browser
2. Tap share/menu button
3. Select "Add to Home Screen"
4. App appears as shortcut
5. Works offline-capable (with progressive enhancement)

---

## 🚀 Testing Checklist

- [ ] Content Protector upload works
- [ ] File validation works (type, size)
- [ ] Search results display correctly
- [ ] Report button shows notification
- [ ] No match message appears when appropriate
- [ ] Deepfake analysis displays results
- [ ] Track My Status timeline modal opens
- [ ] Mobile layout is responsive
- [ ] Touch targets are adequate (44x44px minimum)
- [ ] Colors are accessible (contrast ratios)
- [ ] Navigation switches tabs correctly
- [ ] All buttons are functional
