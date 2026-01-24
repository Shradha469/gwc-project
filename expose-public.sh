#!/bin/bash

# Start the development server
echo "Starting development server..."
npm run dev &
DEV_PID=$!

# Wait for server to start
sleep 5

# Install and use localtunnel
echo "Setting up public tunnel..."
npx localtunnel --port 3001 --subdomain gwc-project-$(date +%s)

# Cleanup
kill $DEV_PID
