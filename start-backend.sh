#!/bin/bash

# Kill any existing Node processes
pkill -f "node server-backend.mjs" 2>/dev/null
pkill -f nodemon 2>/dev/null
sleep 1

# Start the backend server
echo "🚀 Starting backend server..."
npm run dev:backend &
BACKEND_PID=$!

# Wait for server to start
sleep 3

# Test the server
echo ""
echo "✅ Testing backend endpoints..."
echo ""

echo "1. Health Check:"
curl -s http://localhost:3000/health | jq . 2>/dev/null || echo "Failed to connect"

echo ""
echo "2. Root Endpoint:"
curl -s http://localhost:3000/ | jq . 2>/dev/null || echo "Failed"

echo ""
echo "✅ Backend is running on http://localhost:3000"
echo "Press Ctrl+C to stop"

# Keep script running
wait $BACKEND_PID
