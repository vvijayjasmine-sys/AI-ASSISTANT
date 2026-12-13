from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func
from app.db.session import get_db
from app.models.game_score import GameScore

router = APIRouter()

class ScoreSubmission(BaseModel):
    game_type: str  # 'memory', 'math', 'words', 'quiz', 'reaction'
    score: int
    streak: Optional[int] = 0
    time_seconds: Optional[int] = 0
    difficulty: Optional[str] = "medium"

@router.post("/score")
async def submit_score(req: ScoreSubmission, db: AsyncSession = Depends(get_db)):
    user_id = 1
    new_score = GameScore(
        user_id=user_id,
        game_type=req.game_type,
        score=req.score,
        streak=req.streak or 0,
        time_seconds=req.time_seconds or 0,
        difficulty=req.difficulty or "medium"
    )
    db.add(new_score)
    await db.commit()
    await db.refresh(new_score)

    # Get high score for this game
    high_score_res = await db.execute(
        select(func.max(GameScore.score)).where(
            GameScore.user_id == user_id,
            GameScore.game_type == req.game_type
        )
    )
    high_score = high_score_res.scalar() or req.score

    return {
        "id": new_score.id,
        "game_type": new_score.game_type,
        "score": new_score.score,
        "streak": new_score.streak,
        "high_score": high_score,
        "is_new_high": new_score.score >= high_score
    }

@router.get("/stats")
async def get_game_stats(db: AsyncSession = Depends(get_db)):
    user_id = 1
    # Get top scores for each game type
    game_types = ["memory", "math", "words", "quiz", "reaction"]
    stats = {}

    for gt in game_types:
        res = await db.execute(
            select(GameScore).where(
                GameScore.user_id == user_id,
                GameScore.game_type == gt
            ).order_by(desc(GameScore.score)).limit(1)
        )
        best = res.scalars().first()
        stats[gt] = {
            "high_score": best.score if best else 0,
            "best_streak": best.streak if best else 0,
            "best_time": best.time_seconds if best else 0
        }

    return {"stats": stats}
