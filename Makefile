# Trading Simulation Platform - Quick Commands
.PHONY: start stop restart build logs clean help health

# Default target
help:
	@echo "🚀 Trading Simulation Platform Commands"
	@echo "======================================="
	@echo ""
	@echo "make start     - Start the complete platform (UI + Backend + Databases)"
	@echo "make stop      - Stop all services"
	@echo "make restart   - Restart all services"
	@echo "make build     - Rebuild and start all services"
	@echo "make logs      - View all service logs"
	@echo "make logs-ui   - View frontend logs only"
	@echo "make logs-api  - View API gateway logs only"
	@echo "make health    - Run comprehensive health checks"
	@echo "make clean     - Stop and remove all containers and volumes"
	@echo "make status    - Show container status"
	@echo "make help      - Show this help message"
	@echo ""
	@echo "🌐 Platform Access:"
	@echo "   Frontend:  http://localhost:8080"
	@echo "   API:       http://localhost:4000"
	@echo "   Grafana:   http://localhost:3001"

start:
	@echo "🚀 Starting Trading Platform..."
	@./scripts/start-platform.sh

stop:
	@echo "🛑 Stopping Trading Platform..."
	@docker-compose down

restart:
	@echo "🔄 Restarting Trading Platform..."
	@docker-compose restart

build:
	@echo "🏗️  Rebuilding Trading Platform..."
	@docker-compose down
	@docker-compose up -d --build

logs:
	@echo "📜 Showing all service logs..."
	@docker-compose logs -f

logs-ui:
	@echo "📜 Showing frontend logs..."
	@docker-compose logs -f frontend

logs-api:
	@echo "📜 Showing API gateway logs..."
	@docker-compose logs -f api-gateway

health:
	@echo "🏥 Running comprehensive health checks..."
	@./scripts/health-check.sh

clean:
	@echo "🧹 Cleaning up Trading Platform..."
	@docker-compose down -v --remove-orphans
	@docker system prune -f

status:
	@echo "📊 Container Status:"
	@docker-compose ps
