from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.db.base import Base

class GameScore(Base):
    __tablename__ = "game_scores"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    game_type = Column(String(50), nullable=False)  # 'memory', 'math', 'words', 'quiz', 'reaction'
    score = Column(Integer, default=0)
    streak = Column(Integer, default=0)
    time_seconds = Column(Integer, default=0)
    difficulty = Column(String(50), default="medium")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
