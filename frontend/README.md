# FactoryIQ – Manufacturing Excellence Portal

## Project Overview
FactoryIQ is a manufacturing management dashboard designed to monitor project progress and provide an overview of manufacturing operations.

## Technology Stack
- Frontend: React.js, Vite, Bootstrap, CSS
- Backend: Java 21
- Database: SQLite
- API: Java HTTP Server and Fetch API

## Features
- Manufacturing dashboard with KPI cards
- Production performance visualization
- Quality score overview
- Project management dashboard
- Add new projects
- Store project information in SQLite
- Fetch project records through Java API
- Responsive user interface

## How to Run

### Backend
```powershell
cd factoryiq-backend
javac -cp "lib\sqlite-jdbc-3.49.1.0.jar" -d out src\FactoryIQServer.java
java -cp "out;lib\sqlite-jdbc-3.49.1.0.jar" FactoryIQServer
```

### Frontend
```cmd
cd frontend
npm install
npm run dev
```

## Local URLs
- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- Dashboard API: http://localhost:8080/api/dashboard
- Projects API: http://localhost:8080/api/projects

## Database
SQLite database automatically initializes and stores project information.

## Project Status
Core dashboard and project creation functionality implemented. Additional manufacturing modules are planned for future development.