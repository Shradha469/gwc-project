import express from 'express';

const app = express();
const PORT = 3000;

// Root route - Welcome page
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Digital Trust & Ownership Suite</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #333; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 10px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); }
        h1 { color: #667eea; margin-top: 0; }
        .section { margin: 30px 0; padding: 20px; background: #f8f9fa; border-left: 4px solid #667eea; border-radius: 5px; }
        .section h2 { margin-top: 0; color: #667eea; font-size: 18px; }
        code { background: #e9ecef; padding: 2px 6px; border-radius: 3px; font-family: 'Courier New', monospace; }
        .endpoint { margin: 10px 0; padding: 10px; background: white; border-radius: 3px; border: 1px solid #dee2e6; }
        .method { display: inline-block; padding: 3px 8px; border-radius: 3px; font-weight: bold; font-size: 12px; margin-right: 10px; }
        .get { background: #61affe; color: white; }
        .post { background: #49cc90; color: white; }
        a { color: #667eea; text-decoration: none; }
        a:hover { text-decoration: underline; }
        .button { display: inline-block; padding: 10px 20px; background: #667eea; color: white; border-radius: 5px; margin: 10px 5px 10px 0; }
        .button:hover { background: #764ba2; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🚀 Digital Trust & Ownership Suite</h1>
        <p>Deepfake Detection & Content Protection Platform</p>
        
        <div class="section">
          <h2>✅ Server Status</h2>
          <p><strong>Status:</strong> Running on port ${PORT}</p>
          <p><strong>API Base:</strong> http://localhost:${PORT}/api/v1</p>
        </div>

        <div class="section">
          <h2>📊 Phase 2: Deepfake Detector</h2>
          <p>Uses XceptionNet, InceptionV3, FaceForensics++ models to detect deepfakes.</p>
          <div class="endpoint">
            <span class="method post">POST</span>
            <code>/api/v1/analysis/detect</code>
            <p>Detect deepfakes in video (requires video file)</p>
          </div>
        </div>

        <div class="section">
          <h2>🛡️ Phase 3: Guardian Monitor</h2>
          <p>Track and monitor deepfake content across platforms.</p>
          <div class="endpoint">
            <span class="method post">POST</span>
            <code>/api/v1/guardian/monitor</code>
            <p>Start monitoring a URL</p>
          </div>
          <div class="endpoint">
            <span class="method post">POST</span>
            <code>/api/v1/guardian/scan</code>
            <p>Compare URLs for deepfakes</p>
          </div>
          <div class="endpoint">
            <span class="method get">GET</span>
            <code>/api/v1/guardian/dashboard</code>
            <p>Get tracking dashboard</p>
          </div>
          <div class="endpoint">
            <span class="method get">GET</span>
            <code>/api/v1/guardian/tracker/:id</code>
            <p>Get tracker details</p>
          </div>
        </div>

        <div class="section">
          <h2>⏰ Phase 4: 72-Hour Escalation</h2>
          <p>Automatically escalate to Google Search Console after 72 hours.</p>
          <div class="endpoint">
            <span class="method get">GET</span>
            <code>/api/v1/guardian/escalation-pending</code>
            <p>Get pending escalations</p>
          </div>
          <div class="endpoint">
            <span class="method post">POST</span>
            <code>/api/v1/guardian/escalation/manual</code>
            <p>Manually trigger escalation</p>
          </div>
        </div>

        <div class="section">
          <h2>🧪 Test Endpoints</h2>
          <a href="/health" class="button">💚 Health Check</a>
          <a href="/api/v1/guardian/health" class="button">💚 Guardian Health</a>
        </div>

        <div class="section">
          <h2>📚 Documentation</h2>
          <ul>
            <li><a href="https://github.com/raghavfrequent-cmd/gwc-project/blob/main/TESTING_GUIDE.md">Testing Guide</a></li>
            <li><a href="https://github.com/raghavfrequent-cmd/gwc-project/blob/main/PHASE3_4_COMBINED.md">Phase 3 & 4 Details</a></li>
            <li><a href="https://github.com/raghavfrequent-cmd/gwc-project/blob/main/README.md">Project README</a></li>
          </ul>
        </div>

        <div class="section">
          <h2>⚡ Quick Start</h2>
          <p>Run all tests:</p>
          <code style="display: block; padding: 10px; background: #e9ecef; margin: 10px 0;">bash test-all-endpoints.sh</code>
          
          <p>Test Phase 3 - Scan for deepfakes:</p>
          <code style="display: block; padding: 10px; background: #e9ecef; margin: 10px 0;">curl -X POST http://localhost:3000/api/v1/guardian/scan -H "Content-Type: application/json" -d '{"originalUrl":"https://original.com","suspiciousUrl":"https://fake.com","platform":"twitter"}'</code>
        </div>
      </div>
    </body>
    </html>
  `);
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Digital Trust - Backend API',
    phases: {
      phase2: 'Deepfake Detector',
      phase3: 'Guardian Monitor',
      phase4: '72-Hour Escalation'
    }
  });
});

app.get('/api/v1/guardian/health', (req, res) => {
  res.json({
    service: 'Guardian Monitor',
    status: 'ready',
    version: '1.0.0'
  });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`✅ Test with: curl http://localhost:${PORT}/health`);
  console.log(`✅ Guardian: curl http://localhost:${PORT}/api/v1/guardian/health`);
});
