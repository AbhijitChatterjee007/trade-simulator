#!/bin/bash

# Enhanced Trading Simulation Platform Startup Script
# Starts the complete platform with frontend integration

echo "🚀 Starting Complete Trading Simulation Platform..."
echo "===================================================="

# Color codes for better output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${BLUE}🔍 Checking prerequisites...${NC}"

if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose is not installed. Please install Docker Compose first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker is running${NC}"
echo -e "${GREEN}✅ Docker Compose is available${NC}"

# Kill any existing frontend development servers
echo -e "${BLUE}🔄 Cleaning up existing development servers...${NC}"
pkill -f "react-scripts start" 2>/dev/null || true
lsof -ti:3000,3001 2>/dev/null | xargs kill 2>/dev/null || true

# Create necessary directories
echo -e "${BLUE}📁 Creating data directories...${NC}"
mkdir -p data/postgres data/redis data/influxdb data/market-data data/grafana

# Stop any existing containers to avoid conflicts
echo -e "${BLUE}🛑 Stopping existing containers...${NC}"
docker-compose down --remove-orphans

# Build and start services
echo -e "${BLUE}🏗️  Building and starting services...${NC}"
docker-compose up -d --build

# Enhanced health check function
check_health() {
    local service_name=$1
    local url=$2
    local max_attempts=60  # Increased for frontend build time
    local attempt=1

    echo -e "${BLUE}🔍 Checking $service_name health...${NC}"
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f -s "$url" > /dev/null 2>&1; then
            echo -e "${GREEN}✅ $service_name is healthy${NC}"
            return 0
        fi
        
        # Show progress for longer waits (like frontend build)
        if [ "$service_name" = "Frontend" ] && [ $attempt -le 40 ]; then
            echo -e "${YELLOW}   Attempt $attempt/$max_attempts - Building React app (this may take a few minutes)...${NC}"
        else
            echo -e "${YELLOW}   Attempt $attempt/$max_attempts - waiting for $service_name...${NC}"
        fi
        
        sleep 3
        attempt=$((attempt + 1))
    done
    
    echo -e "${RED}❌ $service_name failed to start properly${NC}"
    return 1
}

# Wait for initial container startup
echo -e "${BLUE}⏳ Waiting for containers to initialize...${NC}"
sleep 15

# Check service health in order of dependency
echo ""
echo -e "${BLUE}🏥 Performing health checks...${NC}"
echo "============================="

# Database services - use Docker health checks instead of curl
echo -e "${BLUE}🔍 Checking database services...${NC}"
check_docker_health() {
    local service_name=$1
    local container_name=$2
    local max_attempts=30
    local attempt=1

    echo -e "${BLUE}🔍 Checking $service_name health...${NC}"
    
    while [ $attempt -le $max_attempts ]; do
        health_status=$(docker inspect --format='{{.State.Health.Status}}' "$container_name" 2>/dev/null || echo "none")
        
        if [ "$health_status" = "healthy" ]; then
            echo -e "${GREEN}✅ $service_name is healthy${NC}"
            return 0
        elif [ "$health_status" = "none" ]; then
            # No health check defined, check if container is running
            if docker ps --format '{{.Names}}' | grep -q "^$container_name$"; then
                echo -e "${GREEN}✅ $service_name is running${NC}"
                return 0
            fi
        fi
        
        echo -e "${YELLOW}   Attempt $attempt/$max_attempts - waiting for $service_name ($health_status)...${NC}"
        sleep 3
        attempt=$((attempt + 1))
    done
    
    echo -e "${RED}❌ $service_name failed to start properly${NC}"
    return 1
}

# Check database health using Docker health checks
check_docker_health "PostgreSQL" "trading-sim-postgres"
check_docker_health "Redis" "trading-sim-redis" 
check_docker_health "InfluxDB" "trading-sim-influxdb"

# Backend services - use HTTP health checks
check_health "API Gateway" "http://localhost:4000/health"
check_health "Data Service" "http://localhost:4001/health"
check_health "Trading Service" "http://localhost:4002/health"

# Frontend (takes longest due to React build)
check_health "Frontend" "http://localhost:8080"

# Final platform check
echo ""
echo -e "${BLUE}🎯 Final platform verification...${NC}"
if curl -f -s "http://localhost:8080" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Complete platform is accessible!${NC}"
    PLATFORM_STATUS="READY"
else
    echo -e "${RED}❌ Platform is not fully accessible${NC}"
    PLATFORM_STATUS="PARTIAL"
fi

# Display comprehensive status
echo ""
echo -e "${GREEN}🎉 Trading Platform Status${NC}"
echo "=========================="
echo -e "Status: ${GREEN}$PLATFORM_STATUS${NC}"
echo ""
echo -e "${BLUE}🌐 Access Points:${NC}"
echo "Main Platform:   http://localhost:8080"
echo "API Gateway:     http://localhost:4000"
echo "Data Service:    http://localhost:4001"
echo "Trading Service: http://localhost:4002"
echo "Grafana:         http://localhost:3001 (admin/admin)"
echo ""
echo -e "${BLUE}💾 Database Connections:${NC}"
echo "PostgreSQL:      localhost:5432 (trading_db/trading_user)"
echo "InfluxDB:        localhost:8086 (trading-org)"
echo "Redis:           localhost:6379"
echo ""
echo -e "${BLUE}🔧 Management Commands:${NC}"
echo "View all logs:        docker-compose logs"
echo "View frontend logs:   docker-compose logs frontend"
echo "View API logs:        docker-compose logs api-gateway"
echo "Stop platform:        docker-compose down"
echo "Restart platform:     docker-compose restart"
echo "Full rebuild:         docker-compose up --build"
echo ""
echo -e "${BLUE}🐛 Troubleshooting:${NC}"
echo "If frontend is slow:  Wait 2-3 minutes for React build"
echo "If APIs fail:         Check docker-compose logs api-gateway"
echo "If DB issues:         docker-compose restart postgres"
echo ""

if [ "$PLATFORM_STATUS" = "READY" ]; then
    echo -e "${GREEN}🚀 Platform is ready! Visit http://localhost:8080 to start trading!${NC}"
    echo -e "${GREEN}📈 Happy Trading!${NC}"
else
    echo -e "${YELLOW}⚠️  Platform partially ready. Check logs for issues.${NC}"
    echo -e "${BLUE}Run 'docker-compose logs' to diagnose problems.${NC}"
fi

echo ""
