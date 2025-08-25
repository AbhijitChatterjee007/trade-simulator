# Trading Simulation Platform

A comprehensive trading simulation platform built with Go microservices, React frontend, and modern database technologies.

## Architecture

- **Backend**: Go 1.21+ microservices (API Gateway, Data Service, Trading Service)
- **Frontend**: React 18 with TypeScript
- **Databases**: PostgreSQL 15, InfluxDB 2.7, Redis 7
- **Deployment**: Docker Compose for local development
- **Real-time**: WebSocket for live data streaming

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Git (to clone the repository)

### 🚀 One-Command Startup

1. Clone the repository:
```bash
git clone <repository-url>
cd "Trade simulator"
```

2. **Start everything with one command:**
```bash
make start
```
*or*
```bash
./scripts/start-platform.sh
```

3. **Access the platform:**
   - **Trading Platform**: http://localhost:8080 ⭐ (Complete UI)
   - API Gateway: http://localhost:4000
   - Data Service: http://localhost:4001  
   - Trading Service: http://localhost:4002
   - Grafana Dashboard: http://localhost:3001 (admin/admin)

### ⚡ Quick Commands

```bash
make start     # Start the complete platform
make stop      # Stop all services  
make restart   # Restart everything
make logs      # View all logs
make clean     # Clean up everything
make help      # Show all commands
```

### 🎯 What You Get

- **Professional Trading Interface** with real-time charts
- **Order Placement System** with Indian market compliance
- **Portfolio Management** with P&L tracking
- **Performance Analytics** with risk metrics
- **Real-time Market Data** simulation
- **Complete Backend API** with microservices architecture

### 🔧 Manual Docker Commands (if needed)

```bash
# Start with Docker Compose directly
docker-compose up -d --build

# View container status
docker-compose ps

# View logs
docker-compose logs frontend
docker-compose logs api-gateway

# Stop everything
docker-compose down
```

### 🏥 Service Health Checks

Check if all services are running:
```bash
curl http://localhost:4000/health  # API Gateway
curl http://localhost:4001/health  # Data Service  
curl http://localhost:4002/health  # Trading Service
curl http://localhost:8080         # Frontend Platform
```

## Development

### Hot Reload

All Go services use Air for hot reload during development. Any changes to Go files will automatically restart the services.

### Database Access

- **PostgreSQL**: `localhost:5432`
  - Database: `trading_db`
  - Username: `trading_user`
  - Password: `trading_pass`

- **InfluxDB**: `localhost:8086`
  - Organization: `trading-org`
  - Bucket: `market-data`
  - Token: Set in `.env` file

- **Redis**: `localhost:6379`

### Frontend Development

The frontend is served through Nginx at port 8080, but you can also run it directly:
```bash
cd frontend
npm install
npm start
```

## Features

### Current Implementation
- ✅ Complete project structure
- ✅ Docker Compose setup
- ✅ API Gateway with authentication
- ✅ Database schemas (PostgreSQL)
- ✅ Data service foundation
- ✅ WebSocket real-time communication

### Planned Features
- 🔄 Market data ingestion from external APIs
- 🔄 Technical indicators calculation
- 🔄 Trading service with order execution
- 🔄 Portfolio management
- 🔄 Backtesting engine
- 🔄 React frontend with TradingView charts
- 🔄 Real-time price updates
- 🔄 Performance analytics

## API Documentation

### Authentication
```bash
# Register a new user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","first_name":"John","last_name":"Doe"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Market Data
```bash
# Get all stocks
curl http://localhost:8080/api/data/api/v1/market-data/stocks

# Get specific stock
curl http://localhost:8080/api/data/api/v1/market-data/stocks/RELIANCE
```

## Troubleshooting

### Common Issues

1. **Services not starting**: Check if ports are available
2. **Database connection issues**: Ensure PostgreSQL is healthy
3. **API key issues**: Verify Alpha Vantage API key in `.env`

### Logs
```bash
# View all service logs
docker-compose logs

# View specific service logs
docker-compose logs api-gateway
docker-compose logs data-service
docker-compose logs trading-service
```

### Reset Environment
```bash
# Stop all services and remove volumes
docker-compose down -v

# Rebuild and start
docker-compose up --build -d
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.
