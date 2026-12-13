import json
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.session import get_db
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.memory import Memory
from app.services.agent_orchestrator import orchestrator
from app.services.ai_service import ai_service

router = APIRouter()

class SendMessageRequest(BaseModel):
    conversation_id: Optional[int] = None
    text: str
    model: Optional[str] = "gemini-1.5-flash"
    agent: Optional[str] = "orchestrator"
    stream: Optional[bool] = False

@router.post("/message")
async def send_message(req: SendMessageRequest, db: AsyncSession = Depends(get_db)):
    """
    Sends message to Multi-Agent Orchestrator and saves conversation history.
    """
    user_id = 1 # Default active user

    # Get or create conversation
    conv = None
    if req.conversation_id:
        res = await db.execute(select(Conversation).where(Conversation.id == req.conversation_id))
        conv = res.scalars().first()

    if not conv:
        # Generate auto-title from first message
        first_title = req.text.strip().replace("\n", " ")[:35]
        if len(req.text) > 35:
            first_title += "..."
        conv = Conversation(
            user_id=user_id,
            title=first_title or "New Conversation",
            model=req.model or "gemini-1.5-flash",
            agent=req.agent or "orchestrator"
        )
        db.add(conv)
        await db.flush()

    # Save user message
    user_msg = Message(
        conversation_id=conv.id,
        role="user",
        content=req.text,
        agent=req.agent or "orchestrator"
    )
    db.add(user_msg)
    await db.flush()

    # Load active user memories
    mem_res = await db.execute(
        select(Memory.content).where(Memory.user_id == user_id, Memory.is_active == True)
    )
    memories = list(mem_res.scalars().all())

    # Load previous recent conversation history
    hist_res = await db.execute(
        select(Message).where(Message.conversation_id == conv.id).order_by(Message.id.desc()).limit(6)
    )
    prev_messages = list(hist_res.scalars().all())
    prev_messages.reverse()
    history = [{"role": m.role, "content": m.content} for m in prev_messages if m.id != user_msg.id]

    # Execute Multi-Agent Orchestrator
    agent_output = await orchestrator.execute_agent_pipeline(
        prompt=req.text,
        user_id=user_id,
        session=db,
        model=req.model,
        agent=req.agent,
        memories=memories,
        history=history
    )

    # Save assistant message
    asst_msg = Message(
        conversation_id=conv.id,
        role="assistant",
        content=agent_output["content"],
        agent=agent_output["agent"],
        meta_data=agent_output.get("meta_data", {})
    )
    db.add(asst_msg)
    await db.commit()
    await db.refresh(asst_msg)

    return {
        "conversation_id": conv.id,
        "message_id": asst_msg.id,
        "role": "assistant",
        "agent": agent_output["agent"],
        "content": agent_output["content"],
        "meta_data": agent_output.get("meta_data", {}),
        "created_at": asst_msg.created_at.isoformat() if asst_msg.created_at else None
    }

@router.post("/stream")
async def stream_message(req: SendMessageRequest, db: AsyncSession = Depends(get_db)):
    """
    Streaming SSE response endpoint for real-time typewriter output.
    """
    user_id = 1
    # Fetch memories
    mem_res = await db.execute(
        select(Memory.content).where(Memory.user_id == user_id, Memory.is_active == True)
    )
    memories = list(mem_res.scalars().all())

    async def event_generator():
        detected_agent = orchestrator.detect_intent(req.text, req.agent)
        yield f"data: {json.dumps({'status': 'routing', 'agent': detected_agent})}\n\n"
        
        async for chunk_json in ai_service.stream_response(
            prompt=req.text,
            model=req.model,
            memories=memories
        ):
            yield f"data: {chunk_json}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
