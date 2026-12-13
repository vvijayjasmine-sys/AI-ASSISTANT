from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from datetime import datetime, timedelta
from app.core.config import settings
from app.db.base import Base

# Normalize database URL for async drivers
db_url = settings.DATABASE_URL
if db_url.startswith("sqlite:///"):
    db_url = db_url.replace("sqlite:///", "sqlite+aiosqlite:///")
elif db_url.startswith("postgresql://"):
    db_url = db_url.replace("postgresql://", "postgresql+asyncpg://")

connect_args = {}
if "sqlite" in db_url:
    connect_args = {"check_same_thread": False}

engine = create_async_engine(
    db_url,
    echo=False,
    future=True,
    connect_args=connect_args
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()

async def seed_initial_data(session: AsyncSession):
    from app.models.user import User
    from app.models.conversation import Conversation
    from app.models.message import Message
    from app.models.task import Task
    from app.models.event import CalendarEvent
    from app.models.document import Document
    from app.models.memory import Memory
    from app.models.notification import Notification
    from app.core.security import get_password_hash

    # Check if data exists
    res = await session.execute(select(User).limit(1))
    if res.scalars().first() is not None:
        return

    # Create default demo user
    demo_user = User(
        id=1,
        email="alex.mercer@chatvj.ai",
        name="Alex Mercer",
        hashed_password=get_password_hash("password123"),
        avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        bio="AI SaaS Architect & Productivity Enthusiast",
        plan="Pro Plan"
    )
    session.add(demo_user)
    await session.flush()

    # Initial Welcome Conversation
    conv = Conversation(
        id=1,
        user_id=1,
        title="Welcome to ChatVJ",
        model="gemini-1.5-flash",
        agent="orchestrator",
        is_pinned=True
    )
    session.add(conv)
    await session.flush()

    msg1 = Message(
        conversation_id=1,
        role="assistant",
        content="👋 **Hello Alex, welcome to ChatVJ!**\n\nI am your intelligent multi-agent productivity assistant powered by Google Gemini. Here is what I can do for you:\n\n* 🤖 **Multi-Agent Orchestration**: Auto-routes your intent to specialized agents (Scheduler, Researcher, Summarizer, Coder).\n* 📅 **Calendar & Scheduling**: Schedule meetings with natural language and smart conflict detection.\n* 📄 **Document Intelligence (RAG)**: Upload PDFs/Docs and ask questions or extract actionable tasks.\n* ⚡ **Task Management**: Plan your day, break tasks into subtasks, and track priorities.\n* 🧠 **Game Room**: Sharpen your cognitive speed with quick productivity break games.\n\nTry asking me: *'Schedule a project review meeting tomorrow at 3 PM'* or *'Research top AI trends in 2026'*!",
        agent="orchestrator",
        meta_data={"routed_to": "orchestrator", "status": "ready"}
    )
    session.add(msg1)

    # Initial Tasks
    now = datetime.utcnow()
    tasks = [
        Task(
            user_id=1,
            title="Review Q3 AI Productivity Roadmap",
            description="Assess agent routing latency and document RAG accuracy metrics with the core team.",
            status="in_progress",
            priority="high",
            category="Planning",
            due_date=now + timedelta(days=1, hours=4),
            estimated_minutes=45,
            subtasks=[
                {"id": 1, "title": "Check vector search response times", "completed": True},
                {"id": 2, "title": "Verify calendar conflict algorithms", "completed": True},
                {"id": 3, "title": "Draft performance executive summary", "completed": False}
            ],
            tags=["AI", "Roadmap", "Core"]
        ),
        Task(
            user_id=1,
            title="Finalize Gemini 1.5/2.0 API Streaming Integration",
            description="Ensure server-sent events provide smooth typewriter output with latency under 120ms.",
            status="completed",
            priority="urgent",
            category="Development",
            due_date=now - timedelta(hours=2),
            estimated_minutes=60,
            subtasks=[
                {"id": 1, "title": "Configure HTTPX async streaming", "completed": True},
                {"id": 2, "title": "Implement fallback heuristic engine", "completed": True}
            ],
            tags=["Backend", "FastAPI", "Gemini"]
        ),
        Task(
            user_id=1,
            title="Prepare Design System Review for ChatVJ UI",
            description="Double check color tokens, glassmorphism cards, and responsive drawer on mobile devices.",
            status="todo",
            priority="medium",
            category="Design",
            due_date=now + timedelta(days=2),
            estimated_minutes=30,
            subtasks=[
                {"id": 1, "title": "Check dark mode contrast", "completed": False},
                {"id": 2, "title": "Audit keyboard accessibility", "completed": False}
            ],
            tags=["UI/UX", "Frontend"]
        ),
        Task(
            user_id=1,
            title="Conduct Weekly Focus Session & Brain Break",
            description="Play 3 rounds of Memory Match in Game Room to recharge cognitive bandwidth.",
            status="todo",
            priority="low",
            category="Wellness",
            due_date=now + timedelta(days=3),
            estimated_minutes=15,
            subtasks=[],
            tags=["Wellness", "Games"]
        )
    ]
    session.add_all(tasks)

    # Initial Calendar Events
    events = [
        CalendarEvent(
            user_id=1,
            title="Product Architecture Sync",
            description="Deep dive on multi-agent routing heuristics and prompt chain optimizations.",
            start_time=now.replace(hour=10, minute=0, second=0, microsecond=0) + timedelta(days=1),
            end_time=now.replace(hour=11, minute=0, second=0, microsecond=0) + timedelta(days=1),
            all_day=False,
            color="#7C4DFF",
            location="ChatVJ Virtual Room",
            attendees=["alex.mercer@chatvj.ai", "sarah.chen@chatvj.ai", "marcus.v@chatvj.ai"],
            reminder_minutes=15
        ),
        CalendarEvent(
            user_id=1,
            title="AI Model Benchmark Review",
            description="Evaluate Gemini Flash vs Pro throughput and context caching benchmarks.",
            start_time=now.replace(hour=14, minute=30, second=0, microsecond=0) + timedelta(days=1),
            end_time=now.replace(hour=15, minute=30, second=0, microsecond=0) + timedelta(days=1),
            all_day=False,
            color="#06B6D4",
            location="Boardroom B",
            attendees=["alex.mercer@chatvj.ai", "lead-researcher@chatvj.ai"],
            reminder_minutes=10
        ),
        CalendarEvent(
            user_id=1,
            title="Daily Deep Work & Focus Block",
            description="Uninterrupted coding and documentation time.",
            start_time=now.replace(hour=16, minute=0, second=0, microsecond=0) + timedelta(days=2),
            end_time=now.replace(hour=18, minute=0, second=0, microsecond=0) + timedelta(days=2),
            all_day=False,
            color="#10B981",
            location="Focus Lab",
            attendees=["alex.mercer@chatvj.ai"],
            reminder_minutes=5
        )
    ]
    session.add_all(events)

    # Initial Documents
    docs = [
        Document(
            user_id=1,
            filename="ChatVJ_Architecture_Overview.pdf",
            file_type="pdf",
            file_size=245760,
            extracted_text="ChatVJ Architecture Overview: ChatVJ is built using an asynchronous FastAPI backend paired with a Next.js frontend. The AI subsystem features an intelligent Orchestrator that detects user intents and dispatches tasks to specialized agents. Key agents include Scheduler (calendar management and conflict detection), Researcher (multi-source retrieval and citation synthesis), Summarizer (executive takeaways from long documents), and Game Room (cognitive recharge).",
            summary="High-level architecture documentation explaining the multi-agent dispatch system, RAG pipeline, and calendar conflict resolution logic.",
            key_points=[
                "Multi-agent architecture with dynamic intent routing",
                "Asynchronous FastAPI server with SQLite and PostgreSQL support",
                "Next.js client with responsive SaaS design system and dark mode",
                "Automated RAG query and document summarization"
            ],
            tags=["Architecture", "System", "AI"],
            is_favorite=1
        ),
        Document(
            user_id=1,
            filename="Productivity_Sprint_Notes.txt",
            file_type="txt",
            file_size=12288,
            extracted_text="Sprint Goals: 1. Deploy zero-latency AI streaming with Google Gemini. 2. Implement full Kanban task workflow with AI subtask breakdown. 3. Integrate 5 cognitive mini-games into the Game Room for productive breaks. 4. Support voice input speech-to-text across all major browsers.",
            summary="Sprint notes outlining critical deliverables for the productivity suite release.",
            key_points=[
                "Zero-latency streaming with Gemini",
                "Kanban task board with AI actions",
                "Game room with 5 cognitive mini-games",
                "Speech-to-text voice integration"
            ],
            tags=["Sprint", "Notes"],
            is_favorite=0
        )
    ]
    session.add_all(docs)

    # Initial Memories
    memories = [
        Memory(
            user_id=1,
            key="Work Style",
            content="Prefers concise, structured bullet points with clear actionable next steps.",
            is_active=True
        ),
        Memory(
            user_id=1,
            key="Tech Stack",
            content="Works primarily with Python (FastAPI, SQLAlchemy) and TypeScript (React, Next.js).",
            is_active=True
        ),
        Memory(
            user_id=1,
            key="Scheduling",
            content="Prefers meetings scheduled in the afternoon between 2:00 PM and 5:00 PM.",
            is_active=True
        )
    ]
    session.add_all(memories)

    # Initial Notifications
    notifications = [
        Notification(
            user_id=1,
            title="Welcome to ChatVJ!",
            message="Your intelligent AI productivity workspace is ready. Try creating your first task or asking the Orchestrator a question.",
            type="ai",
            is_read=False,
            action_link="/chat"
        ),
        Notification(
            user_id=1,
            title="Upcoming Meeting: Product Architecture Sync",
            message="Scheduled for tomorrow at 10:00 AM. 3 attendees confirmed.",
            type="calendar",
            is_read=False,
            action_link="/calendar"
        ),
        Notification(
            user_id=1,
            title="Task Priority Alert",
            message="'Review Q3 AI Productivity Roadmap' is due tomorrow.",
            type="task",
            is_read=True,
            action_link="/tasks"
        )
    ]
    session.add_all(notifications)

    await session.commit()

async def init_db():
    # Import all models so Base has all metadata
    from app.models.user import User
    from app.models.conversation import Conversation
    from app.models.message import Message
    from app.models.task import Task
    from app.models.event import CalendarEvent
    from app.models.document import Document
    from app.models.memory import Memory
    from app.models.notification import Notification
    from app.models.game_score import GameScore

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        try:
            await seed_initial_data(session)
        except Exception as e:
            print(f"Seed data notice: {e}")
