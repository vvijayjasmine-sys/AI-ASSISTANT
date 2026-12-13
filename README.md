# AI Productivity Assistant

An AI-powered productivity workspace featuring cognitive games, document RAG, and smart task management.

## 🚀 Features

- **Cognitive Brain Games**: Sharpen your memory and logic between deep work sessions.
- **Smart Pomodoro**: AI-adjusted focus intervals tailored to your energy levels.
- **Automated Tasks**: RAG engine extracts actionable tasks directly from your uploaded documents.

## 🏗️ Architecture

- **Frontend**: Next.js, React, Framer Motion, Vanilla CSS
- **Backend**: FastAPI, SQLAlchemy, Asyncpg
- **Database**: PostgreSQL (Relational Data), Redis (Caching/Sessions)

## 🛠️ Setup Instructions

Ensure you have Docker and Docker Compose installed.

1. **Clone the repository** (if not already done).
2. **Start the services**:
   ```bash
   cd ai-productivity-assistant
   docker-compose up --build
   ```
3. **Access the Application**:
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

## 📁 Project Structure

- `/frontend`: Next.js web application
- `/backend`: FastAPI Python server
- `docker-compose.yml`: Container orchestration
