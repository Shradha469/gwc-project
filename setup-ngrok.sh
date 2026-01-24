#!/bin/bash

# Simple alternative approach without localtunnel
# This uses a simpler method with better error handling

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}=== Alternative: Using ngrok (More Reliable) ===${NC}\n"

# Check if curl is available
if ! command -v curl &> /dev/null; then
    echo -e "${RED}curl is required but not installed${NC}"
    exit 1
fi

echo -e "${YELLOW}Step 1: Installing ngrok...${NC}"
echo -e "${YELLOW}ngrok provides more reliable tunneling${NC}\n"

# Try different installation methods
if command -v ngrok &> /dev/null; then
    echo -e "${GREEN}ngrok already installed${NC}"
else
    # Try npm installation
    if npm list -g ngrok > /dev/null 2>&1 || npm install -g ngrok > /dev/null 2>&1; then
        echo -e "${GREEN}ngrok installed via npm${NC}"
    else
        # Fallback: download directly
        echo -e "${YELLOW}Installing ngrok from online source...${NC}"
        curl -s https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-amd64.zip -o /tmp/ngrok.zip
        unzip -o /tmp/ngrok.zip -d /tmp/
        sudo mv /tmp/ngrok /usr/local/bin/
        chmod +x /usr/local/bin/ngrok
    fi
fi

echo -e "\n${YELLOW}Step 2: Starting backend server (port 3000)...${NC}"
npm run dev > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}Backend PID: $BACKEND_PID${NC}"

sleep 5

echo -e "${YELLOW}Step 3: Creating ngrok tunnel for backend...${NC}"
echo -e "${YELLOW}Keep this terminal open. In another terminal, run:${NC}\n"
echo -e "${YELLOW}npx ngrok http 3000${NC}"
echo -e "${YELLOW}or${NC}"
echo -e "${YELLOW}ngrok http 3000${NC}\n"

# Run ngrok
ngrok http 3000
