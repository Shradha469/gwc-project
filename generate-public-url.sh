#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== Digital Trust & Ownership Suite - Public URL Generator ===${NC}\n"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}npm is not installed. Please install Node.js and npm first.${NC}"
    exit 1
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing npm dependencies...${NC}"
    npm install
fi

echo -e "${YELLOW}Starting backend server (port 3000)...${NC}"
npm run dev > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}Backend started with PID: $BACKEND_PID${NC}"

# Wait longer for backend to fully initialize
echo -e "${YELLOW}Waiting 8 seconds for backend to be ready...${NC}"
sleep 8

# Check if backend is responding
echo -e "${YELLOW}Checking backend health...${NC}"
if ! curl -s http://localhost:3000/api/health > /dev/null 2>&1; then
    echo -e "${YELLOW}Backend not responding yet, checking logs...${NC}"
    tail -20 /tmp/backend.log
    echo -e "${YELLOW}Waiting 5 more seconds...${NC}"
    sleep 5
fi

# Now create tunnels
echo -e "${YELLOW}Installing localtunnel...${NC}"
npm install -g localtunnel > /tmp/lt-install.log 2>&1

echo -e "${YELLOW}Creating backend tunnel (this may take 10-15 seconds)...${NC}"
BACKEND_URL=$(timeout 20 npx localtunnel --port 3000 2>&1 | grep -oP 'https://[^/]+' | head -1)

if [ -z "$BACKEND_URL" ]; then
    echo -e "${RED}Failed to create backend tunnel. Checking error...${NC}"
    echo -e "${RED}$(timeout 20 npx localtunnel --port 3000)${NC}"
    kill $BACKEND_PID
    exit 1
fi

echo -e "${GREEN}✓ Backend tunnel created: $BACKEND_URL${NC}\n"

echo -e "${YELLOW}Creating frontend tunnel (this may take 10-15 seconds)...${NC}"
FRONTEND_URL=$(timeout 20 npx localtunnel --port 3001 2>&1 | grep -oP 'https://[^/]+' | head -1)

if [ -z "$FRONTEND_URL" ]; then
    echo -e "${RED}Failed to create frontend tunnel. Checking error...${NC}"
    echo -e "${RED}$(timeout 20 npx localtunnel --port 3001)${NC}"
    kill $BACKEND_PID
    exit 1
fi

echo -e "${GREEN}✓ Frontend tunnel created: $FRONTEND_URL${NC}\n"

# Display URLs
clear
echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Digital Trust & Ownership Suite - Public URLs Ready!        ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}\n"

echo -e "${GREEN}🌐 Backend API:${NC}"
echo -e "   ${YELLOW}${BACKEND_URL}${NC}\n"

echo -e "${GREEN}🌐 Frontend UI:${NC}"
echo -e "   ${YELLOW}${FRONTEND_URL}${NC}\n"

echo -e "${BLUE}📋 Quick Test Commands:${NC}"
echo -e "   curl ${YELLOW}${BACKEND_URL}/api/health${NC}"
echo -e "   curl ${YELLOW}${BACKEND_URL}/api/analysis${NC}"
echo -e "   Open in browser: ${YELLOW}${FRONTEND_URL}${NC}\n"

echo -e "${YELLOW}⚠️  KEEP THIS TERMINAL OPEN - Tunnels are active!${NC}"
echo -e "${YELLOW}   Press Ctrl+C to stop and cleanup${NC}\n"

# Trap Ctrl+C
trap "
    echo -e '\n${YELLOW}Shutting down...${NC}'
    kill $BACKEND_PID 2>/dev/null
    echo -e '${GREEN}Cleanup complete${NC}'
    exit 0
" SIGINT

# Keep script running indefinitely
tail -f /tmp/backend.log &
TAIL_PID=$!

wait $BACKEND_PID
kill $TAIL_PID 2>/dev/null
