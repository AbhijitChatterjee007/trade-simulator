#!/bin/bash

# Trading Simulation Platform Startup Script
# This script helps you start the platform and verify everything is working

echo "🚀 Starting Trading Simulation Platform..."
echo "========================================"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create necessary directories if they don't exist
echo "📁 Creating data directories..."
mkdir -p data/postgres data/redis data/influxdb data/market-data data/grafana

# Start the services
echo "🐳 Starting Docker containers..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Health check function
check_health() {
    local service_name=$1
    local url=$2
    local max_attempts=30
    local attempt=1

    echo "🔍 Checking $service_name health..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f -s "$url" > /dev/null; then
            echo "✅ $service_name is healthy"
            return 0
        fi
        
        echo "   Attempt $attempt/$max_attempts - waiting for $service_name..."
        sleep 2
        attempt=$((attempt + 1))
    done
    
    echo "❌ $service_name failed to start properly"
    return 1
}

# Check service health
echo ""
echo "🏥 Performing health checks..."
echo "============================="

check_health "API Gateway" "http://localhost:4000/health"
check_health "Data Service" "http://localhost:4001/health"
check_health "Trading Service" "http://localhost:4002/health"

# Check if frontend is accessible
if curl -f -s "http://localhost:8080" > /dev/null; then
    echo "✅ Frontend is accessible"
else
    echo "⚠️  Frontend might still be starting..."
fi

echo ""
echo "🎉 Platform Status Summary"
echo "=========================="
echo "Frontend:        http://localhost:8080"
echo "API Gateway:     http://localhost:4000"
echo "Data Service:    http://localhost:4001"
echo "Trading Service: http://localhost:4002"
echo "Grafana:         http://localhost:3001 (admin/admin)"
echo ""
echo "📊 Database Connections:"
echo "PostgreSQL:      localhost:5432 (trading_db/trading_user)"
echo "InfluxDB:        localhost:8086 (trading-org)"
echo "Redis:           localhost:6379"
echo ""
echo "🔧 Development Commands:"
echo "View logs:       docker-compose logs"
echo "Stop services:   docker-compose down"
echo "Rebuild:         docker-compose up --build"
echo ""
echo "📖 Next Steps:"
echo "1. Visit http://localhost:8080 to access the platform"
echo "2. Check the README.md for API documentation"
echo "3. Use the health check endpoints to verify services"
echo ""
echo "Happy Trading! 📈"
