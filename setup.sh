#!/bin/bash

# ============================================================
# Hybrid Intelligence Portfolio System - Linux/macOS Setup
# ============================================================
set -e  # Exit immediately if any command fails

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo ""
echo -e "${CYAN}=======================================================${NC}"
echo -e "${CYAN}   Hybrid Intelligence Portfolio System - Setup        ${NC}"
echo -e "${CYAN}=======================================================${NC}"
echo ""

# ── Step 1: Environment file ──────────────────────────────────
echo -e "${YELLOW}[1/4] Checking environment file...${NC}"
if [ ! -f .env ]; then
    if [ ! -f .env.example ]; then
        echo -e "${RED}ERROR: .env.example not found! Are you in the right directory?${NC}"
        exit 1
    fi
    cp .env.example .env
    echo -e "${YELLOW}  ⚠  .env created from .env.example${NC}"
    echo -e "${YELLOW}     Please open .env and fill in your API keys, then re-run this script.${NC}"
    exit 0
else
    echo -e "${GREEN}  ✔  .env file found.${NC}"
fi

# ── Step 2: Docker Engine check ───────────────────────────────
echo ""
echo -e "${YELLOW}[2/4] Checking Docker Engine...${NC}"

if ! command -v docker &> /dev/null; then
    echo -e "${RED}ERROR: Docker is not installed on this machine!${NC}"
    echo "  Install it from: https://docs.docker.com/engine/install/"
    exit 1
fi

# Try to connect to the Docker daemon (may need sudo on Linux)
if ! docker info > /dev/null 2>&1; then
    echo -e "${YELLOW}  Retrying with sudo...${NC}"
    if ! sudo docker info > /dev/null 2>&1; then
        echo -e "${RED}ERROR: Docker Engine is not running!${NC}"
        echo "  On Linux, start it with:  sudo systemctl start docker"
        echo "  To avoid needing sudo every time, add yourself to the docker group:"
        echo "    sudo usermod -aG docker \$USER && newgrp docker"
        exit 1
    fi
    # User needs sudo, so use sudo for all docker commands
    SUDO="sudo"
else
    SUDO=""
fi
echo -e "${GREEN}  ✔  Docker Engine is running.${NC}"

# ── Step 3: Detect docker compose (v2 plugin vs v1 standalone) ─
echo ""
echo -e "${YELLOW}[3/4] Starting Docker containers...${NC}"

# Modern Docker ships with 'docker compose' (no hyphen, v2)
if $SUDO docker compose version > /dev/null 2>&1; then
    DOCKER_COMPOSE="$SUDO docker compose"
elif command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE="$SUDO docker-compose"
else
    echo -e "${RED}ERROR: Neither 'docker compose' nor 'docker-compose' found!${NC}"
    echo "  Install Docker Compose: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "  Using: $DOCKER_COMPOSE"

# Build and start containers
$DOCKER_COMPOSE up --build -d

echo ""
echo -e "${GREEN}=======================================================${NC}"
echo -e "${GREEN}   Environment Started Successfully!                   ${NC}"
echo -e "${GREEN}=======================================================${NC}"
echo ""
echo -e "  ${CYAN}[Backend API]${NC} http://localhost:8000/api/docs"
echo -e "  ${CYAN}[Webapp]     ${NC} http://localhost:3000"
echo ""

# ── Step 4: Mobile instructions ───────────────────────────────
echo -e "${YELLOW}[4/4] Mobile App Setup...${NC}"
if command -v npm &> /dev/null; then
    echo "  To run the mobile app, open a new terminal and run:"
    echo "    cd mobile && npm install && npm start"
else
    echo -e "${YELLOW}  ⚠  npm was not found. Install Node.js (>=20) to run the mobile app:${NC}"
    echo "    https://nodejs.org/en/download"
fi
echo ""
echo -e "${GREEN}=======================================================${NC}"
