#!/bin/bash

# Complete setup script - Starts everything needed
# Run this script and follow instructions

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

clear
echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  Digital Trust & Ownership Suite - Complete Setup             ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}\n"

# Step 1: Check Node and npm
echo -e "${YELLOW}Step 1: Checking Node.js and npm...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}ERROR: Node.js not found${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js: $(node -v)${NC}"
echo -e "${GREEN}✓ npm: $(npm -v)${NC}\n"

# Step 2: Install dependencies
echo -e "${YELLOW}Step 2: Installing dependencies...${NC}"
npm install > /dev/null 2>&1
echo -e "${GREEN}✓ Dependencies installed${NC}\n"

# Step 3: Create necessary directories
echo -e "${YELLOW}Step 3: Creating directories...${NC}"
mkdir -p uploads logs
echo -e "${GREEN}✓ Directories created${NC}\n"

# Step 4: Instructions
clear
echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  Setup Complete! Now Open TWO New Terminals                   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}\n"

echo -e "${YELLOW}📋 TERMINAL 1 - Start Backend API (Port 3000):${NC}"
echo -e "${GREEN}npm run dev:backend${NC}\n"

echo -e "${YELLOW}📋 TERMINAL 2 - Start Frontend (Port 3001):${NC}"
echo -e "${GREEN}npm run dev${NC}\n"

echo -e "${YELLOW}🔗 TERMINAL 3 (Optional) - Create Port Forwarding:${NC}"
echo -e "${GREEN}# In VS Code bottom panel, click 'Ports'${NC}"
echo -e "${GREEN}# Click '+' to add port 3001 (frontend)${NC}"
echo -e "${GREEN}# Right-click port 3001 → 'Copy URL'${NC}\n"

echo -e "${BLUE}═══════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}✓ Ready to start! Open new terminals and run the commands above.${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════════════════${NC}\n"

echo -e "${YELLOW}⏱️  Expected startup times:${NC}"
echo -e "   Backend: 3-5 seconds"
echo -e "   Frontend: 2-3 seconds\n"

echo -e "${YELLOW}🎯 What to expect:${NC}"
echo -e "   Backend: ${GREEN}Server is running on http://localhost:3000${NC}"
echo -e "   Frontend: ${GREEN}➜  Local:   http://localhost:3001/${NC}\n"

echo -e "${YELLOW}✅ When both are running:${NC}"
echo -e "   1. Forward port 3001 in VS Code"
echo -e "   2. Open the public URL in browser"
echo -e "   3. You should see the Guardian Monitor Dashboard\n"
