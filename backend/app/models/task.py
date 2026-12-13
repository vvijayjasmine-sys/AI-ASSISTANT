from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from app.db.base import Base

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(50), default="todo")  # 'todo', 'in_progress', 'completed'
    priority = Column(String(50), default="medium")  # 'low', 'medium', 'high', 'urgent'
    category = Column(String(100), default="General")
    due_date = Column(DateTime(timezone=True), nullable=True)
    estimated_minutes = Column(Integer, default=30)
    subtasks = Column(JSON, default=list)  # list of {"id": int, "title": str, "completed": bool}
    tags = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
