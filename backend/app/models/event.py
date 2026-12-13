from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from app.db.base import Base

class CalendarEvent(Base):
    __tablename__ = "calendar_events"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    start_time = Column(DateTime(timezone=True), nullable=False)
    end_time = Column(DateTime(timezone=True), nullable=False)
    all_day = Column(Boolean, default=False)
    color = Column(String(50), default="#7C4DFF")
    location = Column(String(255), nullable=True)
    attendees = Column(JSON, default=list)  # list of strings/emails
    reminder_minutes = Column(Integer, default=15)
    recurrence = Column(String(50), default="none")  # 'none', 'daily', 'weekly', 'monthly'
    created_at = Column(DateTime(timezone=True), server_default=func.now())
