#!/bin/bash

# Simple ngrok setup - No passwords, just works
# Prerequisites: ngrok must be installed globally

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}=== Simple Public URL Setup with ngrok ===${NC}\n"

# Check if ngrok is installed
if ! command -v ngrok &> /dev/null; then
    echo -e "${YELLOW}Installing ngrok...${NC}"
    
    # Try npm first
    if command -v npm &> /dev/null; then
        npm install -g ngrok
    else
        # Download directly
        echo -e "${YELLOW}Downloading ngrok...${NC}"
        curl -s https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-amd64.zip -o /tmp/ngrok.zip 2>/dev/null
        if [ -f /tmp/ngrok.zip ]; then
            unzip -o /tmp/ngrok.zip -d /usr/local/bin/ 2>/dev/null
            chmod +x /usr/local/bin/ngrok
        fi
    fi
fi

# Verify ngrok is now available
if ! command -v ngrok &> /dev/null; then
    echo -e "${RED}ERROR: Could not install ngrok${NC}"
    echo -e "${YELLOW}Please install manually: npm install -g ngrok${NC}"
    exit 1
fi

echo -e "${GREEN}✓ ngrok is ready${NC}\n"

# Check if backend is running
echo -e "${YELLOW}Checking if backend is running on port 3000...${NC}"
if ! curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo -e "${RED}ERROR: Backend not running on port 3000${NC}"
    echo -e "${YELLOW}Please start the server first:${NC}"
    echo -e "${GREEN}npm run dev${NC}\n"
    exit 1
fi

echo -e "${GREEN}✓ Backend is running${NC}\n"

# Create tunnel
echo -e "${YELLOW}Creating public tunnel...${NC}\n"
ngrok http 3000

