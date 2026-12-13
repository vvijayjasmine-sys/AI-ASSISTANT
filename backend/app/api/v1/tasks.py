from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.db.session import get_db
from app.models.task import Task
from app.services.task_service import task_service

router = APIRouter()

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    priority: Optional[str] = "medium"  # low, medium, high, urgent
    category: Optional[str] = "General"
    due_date: Optional[datetime] = None
    estimated_minutes: Optional[int] = 30
    subtasks: Optional[List[Dict[str, Any]]] = []
    tags: Optional[List[str]] = []

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None  # todo, in_progress, completed
    priority: Optional[str] = None
    category: Optional[str] = None
    due_date: Optional[datetime] = None
    estimated_minutes: Optional[int] = None
    subtasks: Optional[List[Dict[str, Any]]] = None
    tags: Optional[List[str]] = None

class TaskBreakdownRequest(BaseModel):
    title: str
    description: Optional[str] = None
    model: Optional[str] = "gemini-1.5-flash"

@router.get("/")
async def list_tasks(db: AsyncSession = Depends(get_db)):
    user_id = 1
    res = await db.execute(
        select(Task).where(Task.user_id == user_id).order_by(desc(Task.created_at))
    )
    tasks = res.scalars().all()
    return [
        {
            "id": t.id,
            "title": t.title,
            "description": t.description,
            "status": t.status,
            "priority": t.priority,
            "category": t.category,
            "due_date": t.due_date.isoformat() if t.due_date else None,
            "estimated_minutes": t.estimated_minutes,
            "subtasks": t.subtasks or [],
            "tags": t.tags or [],
            "created_at": t.created_at.isoformat() if t.created_at else None
        }
        for t in tasks
    ]

@router.post("/")
async def create_task(req: TaskCreate, db: AsyncSession = Depends(get_db)):
    user_id = 1
    new_task = Task(
        user_id=user_id,
        title=req.title,
        description=req.description,
        status="todo",
        priority=req.priority or "medium",
        category=req.category or "General",
        due_date=req.due_date,
        estimated_minutes=req.estimated_minutes or 30,
        subtasks=req.subtasks or [],
        tags=req.tags or []
    )
    db.add(new_task)
    await db.commit()
    await db.refresh(new_task)
    return {
        "id": new_task.id,
        "title": new_task.title,
        "description": new_task.description,
        "status": new_task.status,
        "priority": new_task.priority,
        "category": new_task.category,
        "due_date": new_task.due_date.isoformat() if new_task.due_date else None,
        "estimated_minutes": new_task.estimated_minutes,
        "subtasks": new_task.subtasks or [],
        "tags": new_task.tags or [],
        "created_at": new_task.created_at.isoformat() if new_task.created_at else None
    }

@router.put("/{task_id}")
async def update_task(task_id: int, req: TaskUpdate, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Task).where(Task.id == task_id))
    task = res.scalars().first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    if req.title is not None:
        task.title = req.title
    if req.description is not None:
        task.description = req.description
    if req.status is not None:
        task.status = req.status
    if req.priority is not None:
        task.priority = req.priority
    if req.category is not None:
        task.category = req.category
    if req.due_date is not None:
        task.due_date = req.due_date
    if req.estimated_minutes is not None:
        task.estimated_minutes = req.estimated_minutes
    if req.subtasks is not None:
        task.subtasks = req.subtasks
    if req.tags is not None:
        task.tags = req.tags

    await db.commit()
    await db.refresh(task)
    return {
        "id": task.id,
        "title": task.title,
        "description": task.description,
        "status": task.status,
        "priority": task.priority,
        "category": task.category,
        "due_date": task.due_date.isoformat() if task.due_date else None,
        "estimated_minutes": task.estimated_minutes,
        "subtasks": task.subtasks or [],
        "tags": task.tags or []
    }

@router.delete("/{task_id}")
async def delete_task(task_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Task).where(Task.id == task_id))
    task = res.scalars().first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    await db.delete(task)
    await db.commit()
    return {"message": "Task deleted successfully"}

@router.post("/ai-breakdown")
async def ai_breakdown(req: TaskBreakdownRequest):
    subtasks = await task_service.breakdown_task(req.title, req.description, req.model)
    return {"subtasks": subtasks}

@router.post("/ai-prioritize")
async def ai_prioritize(db: AsyncSession = Depends(get_db)):
    user_id = 1
    res = await db.execute(select(Task).where(Task.user_id == user_id, Task.status != "completed"))
    tasks = res.scalars().all()
    tasks_data = [{"id": t.id, "title": t.title, "priority": t.priority} for t in tasks]
    
    result = await task_service.prioritize_tasks(tasks_data)
    return result
