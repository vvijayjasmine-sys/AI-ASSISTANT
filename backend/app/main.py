from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import sys
import os

# Ensure backend root directory is in sys.path for serverless runtime (e.g. Vercel)
backend_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_root not in sys.path:
    sys.path.insert(0, backend_root)

from app.core.config import settings
from app.db.session import init_db
from app.api.v1 import (
    auth,
    chat,
    conversations,
    documents,
    tasks,
    calendar,
    memories,
    notifications,
    game,
    tools,
    search,
    agents
)

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables and seed sample data on startup
    await init_db()
    print("[ChatVJ] Backend Database initialized and seeded successfully!")
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Full-stack API for ChatVJ: Intelligent Multi-Agent Productivity Assistant",
    version=settings.VERSION,
    lifespan=lifespan
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include All Routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(chat.router, prefix="/api/v1/chat", tags=["Chat"])
app.include_router(conversations.router, prefix="/api/v1/conversations", tags=["Conversations"])
app.include_router(documents.router, prefix="/api/v1/documents", tags=["Documents"])
app.include_router(tasks.router, prefix="/api/v1/tasks", tags=["Tasks"])
app.include_router(calendar.router, prefix="/api/v1/calendar", tags=["Calendar"])
app.include_router(memories.router, prefix="/api/v1/memories", tags=["Memories"])
app.include_router(notifications.router, prefix="/api/v1/notifications", tags=["Notifications"])
app.include_router(game.router, prefix="/api/v1/game", tags=["Game"])
app.include_router(tools.router, prefix="/api/v1/tools", tags=["AI Tools"])
app.include_router(search.router, prefix="/api/v1/search", tags=["Global Search"])
app.include_router(agents.router, prefix="/api/v1/agents", tags=["Specialized Agents"])

@app.get("/health")
async def health_check():
    return {
        "status": "online",
        "product": "ChatVJ — Intelligent Productivity Assistant",
        "version": settings.VERSION,
        "gemini_configured": bool(settings.GEMINI_API_KEY)
    }

