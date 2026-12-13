from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.db.session import get_db
from app.models.memory import Memory

router = APIRouter()

class MemoryCreate(BaseModel):
    key: Optional[str] = "General"
    content: str
    is_active: Optional[bool] = True

class MemoryUpdate(BaseModel):
    key: Optional[str] = None
    content: Optional[str] = None
    is_active: Optional[bool] = None

@router.get("/")
async def list_memories(db: AsyncSession = Depends(get_db)):
    user_id = 1
    res = await db.execute(
        select(Memory).where(Memory.user_id == user_id).order_by(desc(Memory.created_at))
    )
    memories = res.scalars().all()
    return [
        {
            "id": m.id,
            "key": m.key,
            "content": m.content,
            "is_active": bool(m.is_active),
            "created_at": m.created_at.isoformat() if m.created_at else None
        }
        for m in memories
    ]

@router.post("/")
async def create_memory(req: MemoryCreate, db: AsyncSession = Depends(get_db)):
    user_id = 1
    new_mem = Memory(
        user_id=user_id,
        key=req.key or "General",
        content=req.content,
        is_active=req.is_active if req.is_active is not None else True
    )
    db.add(new_mem)
    await db.commit()
    await db.refresh(new_mem)
    return {
        "id": new_mem.id,
        "key": new_mem.key,
        "content": new_mem.content,
        "is_active": bool(new_mem.is_active)
    }

@router.put("/{mem_id}")
async def update_memory(mem_id: int, req: MemoryUpdate, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Memory).where(Memory.id == mem_id))
    mem = res.scalars().first()
    if not mem:
        raise HTTPException(status_code=404, detail="Memory item not found")

    if req.key is not None:
        mem.key = req.key
    if req.content is not None:
        mem.content = req.content
    if req.is_active is not None:
        mem.is_active = req.is_active

    await db.commit()
    await db.refresh(mem)
    return {
        "id": mem.id,
        "key": mem.key,
        "content": mem.content,
        "is_active": bool(mem.is_active)
    }

@router.delete("/{mem_id}")
async def delete_memory(mem_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Memory).where(Memory.id == mem_id))
    mem = res.scalars().first()
    if not mem:
        raise HTTPException(status_code=404, detail="Memory item not found")

    await db.delete(mem)
    await db.commit()
    return {"message": "Memory deleted successfully"}
