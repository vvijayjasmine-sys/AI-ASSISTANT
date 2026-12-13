from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete, desc
from app.db.session import get_db
from app.models.conversation import Conversation
from app.models.message import Message

router = APIRouter()

class ConversationCreate(BaseModel):
    title: Optional[str] = "New Conversation"
    model: Optional[str] = "gemini-1.5-flash"
    agent: Optional[str] = "orchestrator"

class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    is_pinned: Optional[bool] = None
    model: Optional[str] = None
    agent: Optional[str] = None

@router.get("/")
async def list_conversations(db: AsyncSession = Depends(get_db)):
    user_id = 1
    res = await db.execute(
        select(Conversation)
        .where(Conversation.user_id == user_id)
        .order_by(desc(Conversation.is_pinned), desc(Conversation.updated_at))
    )
    convs = res.scalars().all()
    return [
        {
            "id": c.id,
            "title": c.title,
            "model": c.model,
            "agent": c.agent,
            "is_pinned": c.is_pinned,
            "created_at": c.created_at.isoformat() if c.created_at else None,
            "updated_at": c.updated_at.isoformat() if c.updated_at else None
        }
        for c in convs
    ]

@router.post("/")
async def create_conversation(req: ConversationCreate, db: AsyncSession = Depends(get_db)):
    user_id = 1
    new_conv = Conversation(
        user_id=user_id,
        title=req.title or "New Conversation",
        model=req.model or "gemini-1.5-flash",
        agent=req.agent or "orchestrator"
    )
    db.add(new_conv)
    await db.commit()
    await db.refresh(new_conv)
    return {
        "id": new_conv.id,
        "title": new_conv.title,
        "model": new_conv.model,
        "agent": new_conv.agent,
        "is_pinned": new_conv.is_pinned,
        "created_at": new_conv.created_at.isoformat() if new_conv.created_at else None,
        "updated_at": new_conv.updated_at.isoformat() if new_conv.updated_at else None
    }

@router.get("/{conv_id}")
async def get_conversation(conv_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Conversation).where(Conversation.id == conv_id))
    conv = res.scalars().first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    msg_res = await db.execute(
        select(Message).where(Message.conversation_id == conv_id).order_by(Message.id.asc())
    )
    messages = msg_res.scalars().all()

    return {
        "id": conv.id,
        "title": conv.title,
        "model": conv.model,
        "agent": conv.agent,
        "is_pinned": conv.is_pinned,
        "created_at": conv.created_at.isoformat() if conv.created_at else None,
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "agent": m.agent,
                "meta_data": m.meta_data,
                "created_at": m.created_at.isoformat() if m.created_at else None
            }
            for m in messages
        ]
    }

@router.put("/{conv_id}")
async def update_conversation(conv_id: int, req: ConversationUpdate, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Conversation).where(Conversation.id == conv_id))
    conv = res.scalars().first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if req.title is not None:
        conv.title = req.title
    if req.is_pinned is not None:
        conv.is_pinned = req.is_pinned
    if req.model is not None:
        conv.model = req.model
    if req.agent is not None:
        conv.agent = req.agent

    await db.commit()
    await db.refresh(conv)
    return {
        "id": conv.id,
        "title": conv.title,
        "model": conv.model,
        "agent": conv.agent,
        "is_pinned": conv.is_pinned
    }

@router.delete("/{conv_id}")
async def delete_conversation(conv_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Conversation).where(Conversation.id == conv_id))
    conv = res.scalars().first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    await db.delete(conv)
    await db.commit()
    return {"message": "Conversation deleted successfully"}
