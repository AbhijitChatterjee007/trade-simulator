<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->
- [x] Verify that the copilot-instructions.md file in the .github directory is created.

- [x] Clarify Project Requirements
	<!-- Trading simulation platform with Go microservices backend, React TypeScript frontend, PostgreSQL, InfluxDB, Redis, Docker Compose for local macOS deployment -->

- [x] Scaffold the Project
	<!-- Complete project structure created with Docker Compose, API Gateway service, database schemas, and configuration files -->

- [x] Customize the Project
	<!-- Trading simulation platform with complete Go microservices architecture, Docker setup, database schemas, and React frontend foundation -->

- [x] Install Required Extensions
	<!-- No extensions required for this multi-service architecture project -->

- [x] Compile the Project
	<!-- Project uses Docker Compose for orchestration - no direct compilation needed. Use 'docker-compose up --build' to build and start all services -->

- [x] Create and Run Task
	<!-- Use Docker Compose instead of VS Code tasks. Run './scripts/start.sh' or 'docker-compose up' to start the platform -->

- [x] Launch the Project
	<!-- Project can be launched using Docker Compose. See README.md for startup instructions -->

- [x] Frontend Development Server Management
	<!-- IMPORTANT: Always kill any existing frontend development servers before starting a new one to avoid port conflicts. Use 'pkill -f "react-scripts start"' or 'lsof -ti:3000,3001 | xargs kill' to stop previous React servers, then start with 'PORT=3001 npm start' to avoid Docker port 3000 conflict -->

- [x] Ensure Documentation is Complete
	<!-- README.md and copilot-instructions.md completed with comprehensive setup and usage instructions -->
