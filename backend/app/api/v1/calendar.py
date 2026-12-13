from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, desc
from app.db.session import get_db
from app.models.event import CalendarEvent
from app.services.calendar_service import calendar_service

router = APIRouter()

class EventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    start_time: datetime
    end_time: datetime
    all_day: Optional[bool] = False
    color: Optional[str] = "#7C4DFF"
    location: Optional[str] = None
    attendees: Optional[List[str]] = []
    reminder_minutes: Optional[int] = 15
    recurrence: Optional[str] = "none"

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    all_day: Optional[bool] = None
    color: Optional[str] = None
    location: Optional[str] = None
    attendees: Optional[List[str]] = None
    reminder_minutes: Optional[int] = None
    recurrence: Optional[str] = None

class ConflictCheckRequest(BaseModel):
    start_time: datetime
    end_time: datetime
    exclude_event_id: Optional[int] = None

class AIScheduleRequest(BaseModel):
    prompt: str
    model: Optional[str] = "gemini-flash-latest"

@router.get("/events")
async def list_events(db: AsyncSession = Depends(get_db)):
    user_id = 1
    res = await db.execute(
        select(CalendarEvent).where(CalendarEvent.user_id == user_id).order_by(CalendarEvent.start_time.asc())
    )
    events = res.scalars().all()
    return [
        {
            "id": e.id,
            "title": e.title,
            "description": e.description,
            "start_time": e.start_time.isoformat() if e.start_time else None,
            "end_time": e.end_time.isoformat() if e.end_time else None,
            "all_day": bool(e.all_day),
            "color": e.color or "#7C4DFF",
            "location": e.location,
            "attendees": e.attendees or [],
            "reminder_minutes": e.reminder_minutes,
            "recurrence": e.recurrence or "none",
            "created_at": e.created_at.isoformat() if e.created_at else None
        }
        for e in events
    ]

@router.post("/ai-schedule")
async def ai_schedule(req: AIScheduleRequest, db: AsyncSession = Depends(get_db)):
    user_id = 1
    if not req.prompt or not req.prompt.strip():
        raise HTTPException(status_code=400, detail="Scheduling prompt cannot be empty")

    result = await calendar_service.parse_and_schedule_with_ai(
        session=db,
        user_id=user_id,
        prompt=req.prompt,
        model=req.model or "gemini-flash-latest"
    )
    return result

@router.post("/events")
async def create_event(req: EventCreate, db: AsyncSession = Depends(get_db)):
    user_id = 1

    conflicts = await calendar_service.check_conflicts(
        session=db,
        user_id=user_id,
        start_time=req.start_time,
        end_time=req.end_time
    )

    new_event = CalendarEvent(
        user_id=user_id,
        title=req.title,
        description=req.description,
        start_time=req.start_time,
        end_time=req.end_time,
        all_day=req.all_day or False,
        color=req.color or "#7C4DFF",
        location=req.location,
        attendees=req.attendees or [],
        reminder_minutes=req.reminder_minutes or 15,
        recurrence=req.recurrence or "none"
    )
    db.add(new_event)
    await db.commit()
    await db.refresh(new_event)

    return {
        "id": new_event.id,
        "title": new_event.title,
        "description": new_event.description,
        "start_time": new_event.start_time.isoformat(),
        "end_time": new_event.end_time.isoformat(),
        "all_day": bool(new_event.all_day),
        "color": new_event.color,
        "location": new_event.location,
        "attendees": new_event.attendees,
        "reminder_minutes": new_event.reminder_minutes,
        "has_conflicts": len(conflicts) > 0,
        "conflicts_count": len(conflicts)
    }

@router.put("/events/{event_id}")
async def update_event(event_id: int, req: EventUpdate, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(CalendarEvent).where(CalendarEvent.id == event_id))
    event = res.scalars().first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    if req.title is not None:
        event.title = req.title
    if req.description is not None:
        event.description = req.description
    if req.start_time is not None:
        event.start_time = req.start_time
    if req.end_time is not None:
        event.end_time = req.end_time
    if req.all_day is not None:
        event.all_day = req.all_day
    if req.color is not None:
        event.color = req.color
    if req.location is not None:
        event.location = req.location
    if req.attendees is not None:
        event.attendees = req.attendees
    if req.reminder_minutes is not None:
        event.reminder_minutes = req.reminder_minutes
    if req.recurrence is not None:
        event.recurrence = req.recurrence

    await db.commit()
    await db.refresh(event)
    return {
        "id": event.id,
        "title": event.title,
        "description": event.description,
        "start_time": event.start_time.isoformat(),
        "end_time": event.end_time.isoformat(),
        "color": event.color,
        "all_day": bool(event.all_day)
    }

@router.delete("/events/{event_id}")
async def delete_event(event_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(CalendarEvent).where(CalendarEvent.id == event_id))
    event = res.scalars().first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    await db.delete(event)
    await db.commit()
    return {"message": "Event deleted successfully"}

@router.post("/check-conflicts")
async def check_conflicts(req: ConflictCheckRequest, db: AsyncSession = Depends(get_db)):
    user_id = 1
    conflicts = await calendar_service.check_conflicts(
        session=db,
        user_id=user_id,
        start_time=req.start_time,
        end_time=req.end_time,
        exclude_event_id=req.exclude_event_id
    )
    return {
        "has_conflicts": len(conflicts) > 0,
        "conflicts": [
            {
                "id": c.id,
                "title": c.title,
                "start_time": c.start_time.isoformat(),
                "end_time": c.end_time.isoformat()
            }
            for c in conflicts
        ]
    }
