# Digital Trust & Ownership Suite

A comprehensive web application for deepfake detection and content protection, built with React, TypeScript, and Tailwind CSS.

## Features

### 🔍 Deepfake Detection
- Upload images for AI-powered deepfake analysis
- Real-time confidence scoring and detection results
- Support for various deepfake types (face swap, voice synthesis)
- Source tracking for detected deepfakes

### 🛡️ Content Protection
- Upload documents and images for similarity analysis
- Web scraping simulation for content verification
- Copyright violation detection and reporting
- DMCA takedown request simulation

### 📊 Guardian Monitor
- Real-time monitoring dashboard
- Escalation tracking for reported content
- Platform-specific status updates
- Automated takedown notifications

### 📱 Responsive Design
- Dark theme optimized interface
- Mobile-friendly responsive layout
- Intuitive navigation between features

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Deployment**: Static hosting (GitHub Pages, Netlify, Vercel)

## Quick Start

### Prerequisites
- Node.js 16+ and npm

### Installation
```bash
# Clone the repository
git clone https://github.com/aishwaryagreeni/gwc-project.git
cd gwc-project

# Install dependencies
npm install

# Build for production
npm run build

# Serve locally (optional)
npx serve dist
```

### Development
```bash
# Start development server
npm run dev
```

## Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/              # Main application pages
├── services/           # Mock API services
├── utils/              # Utility functions
└── models/             # TypeScript interfaces
```

## Features Overview

### Deepfake Detector
Upload suspicious images to analyze them for manipulation. The system provides:
- Confidence scores (0-100%)
- Deepfake type identification
- Source attribution
- Report generation for violations

### Content Protector
Protect your digital content by:
- Uploading original files
- Scanning web for similar content
- Identifying potential copyright violations
- Initiating takedown procedures

### Guardian Monitor
Track the status of reported content:
- Real-time escalation updates
- Platform-specific monitoring
- Automated notification system
- Resolution tracking

## Static Deployment

This application is designed to run as a static website without backend servers. All functionality is simulated client-side for demonstration purposes.

### Deploy to GitHub Pages
1. Push your code to GitHub
2. Go to Repository Settings → Pages
3. Set source to "Deploy from a branch"
4. Select main branch and `/dist` folder
5. Access your live app at the provided URL

### Deploy to Netlify/Vercel
1. Build the project: `npm run build`
2. Upload the `dist/` folder to your hosting platform
3. Your app will be live instantly

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is developed for educational and demonstration purposes.

## Contact

For questions or feedback, please open an issue on GitHub.</content>
<parameter name="filePath">/workspaces/gwc-project/README.md