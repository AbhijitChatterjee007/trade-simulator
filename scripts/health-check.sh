#!/bin/bash

# Database Health Check Script
# Tests actual database connectivity

echo "🔍 Testing Database Connectivity..."
echo "=================================="

# Test PostgreSQL
echo "🐘 PostgreSQL:"
if docker exec trading-sim-postgres pg_isready -U trading_user -d trading_db -h localhost >/dev/null 2>&1; then
    echo "✅ PostgreSQL is accepting connections"
    # Test actual query
    if docker exec trading-sim-postgres psql -U trading_user -d trading_db -c "SELECT 1;" >/dev/null 2>&1; then
        echo "✅ PostgreSQL query test successful"
    else
        echo "❌ PostgreSQL query test failed"
    fi
else
    echo "❌ PostgreSQL is not ready"
fi

# Test Redis
echo "🔴 Redis:"
if docker exec trading-sim-redis redis-cli ping >/dev/null 2>&1; then
    echo "✅ Redis is responding to ping"
else
    echo "❌ Redis is not responding"
fi

# Test InfluxDB
echo "📊 InfluxDB:"
if curl -s http://localhost:8086/health >/dev/null 2>&1; then
    echo "✅ InfluxDB health endpoint is responding"
else
    echo "❌ InfluxDB health endpoint is not responding"
fi

echo ""
echo "🔗 Backend Services:"

# Test API Gateway
if curl -s http://localhost:4000/health >/dev/null 2>&1; then
    echo "✅ API Gateway is responding"
else
    echo "❌ API Gateway is not responding"
fi

# Test Data Service
if curl -s http://localhost:4001/health >/dev/null 2>&1; then
    echo "✅ Data Service is responding"
else
    echo "❌ Data Service is not responding"
fi

# Test Trading Service
if curl -s http://localhost:4002/health >/dev/null 2>&1; then
    echo "✅ Trading Service is responding"
else
    echo "❌ Trading Service is not responding"
fi

echo ""
echo "🌐 Frontend:"
if curl -s http://localhost:8080 >/dev/null 2>&1; then
    echo "✅ Frontend is accessible"
else
    echo "❌ Frontend is not accessible"
fi

echo ""
echo "🎯 Platform Status: All checks completed"
