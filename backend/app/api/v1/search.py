from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from app.db.session import get_db
from app.models.conversation import Conversation
from app.models.document import Document
from app.models.task import Task
from app.models.event import CalendarEvent

router = APIRouter()

@router.get("/")
async def global_search(q: str = "", db: AsyncSession = Depends(get_db)):
    if not q or len(q.strip()) < 2:
        return {
            "conversations": [],
            "documents": [],
            "tasks": [],
            "events": []
        }

    user_id = 1
    term = f"%{q.strip().lower()}%"

    # Search conversations
    conv_res = await db.execute(
        select(Conversation).where(
            Conversation.user_id == user_id,
            Conversation.title.ilike(term)
        ).limit(5)
    )
    convs = [
        {"id": c.id, "title": c.title, "type": "conversation", "link": f"/chat?id={c.id}"}
        for c in conv_res.scalars().all()
    ]

    # Search documents
    doc_res = await db.execute(
        select(Document).where(
            Document.user_id == user_id,
            or_(
                Document.filename.ilike(term),
                Document.summary.ilike(term)
            )
        ).limit(5)
    )
    docs = [
        {"id": d.id, "title": d.filename, "subtitle": d.summary[:60] if d.summary else "", "type": "document", "link": "/documents"}
        for d in doc_res.scalars().all()
    ]

    # Search tasks
    task_res = await db.execute(
        select(Task).where(
            Task.user_id == user_id,
            or_(
                Task.title.ilike(term),
                Task.description.ilike(term)
            )
        ).limit(5)
    )
    tasks = [
        {"id": t.id, "title": t.title, "subtitle": f"Status: {t.status} | Priority: {t.priority}", "type": "task", "link": "/tasks"}
        for t in task_res.scalars().all()
    ]

    # Search events
    event_res = await db.execute(
        select(CalendarEvent).where(
            CalendarEvent.user_id == user_id,
            CalendarEvent.title.ilike(term)
        ).limit(5)
    )
    events = [
        {"id": e.id, "title": e.title, "subtitle": e.start_time.strftime("%b %d, %I:%M %p") if e.start_time else "", "type": "event", "link": "/calendar"}
        for e in event_res.scalars().all()
    ]

    return {
        "conversations": convs,
        "documents": docs,
        "tasks": tasks,
        "events": events
    }
