from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, update, delete
from app.db.session import get_db
from app.models.notification import Notification

router = APIRouter()

@router.get("/")
async def list_notifications(db: AsyncSession = Depends(get_db)):
    user_id = 1
    res = await db.execute(
        select(Notification).where(Notification.user_id == user_id).order_by(desc(Notification.created_at)).limit(20)
    )
    notifs = res.scalars().all()
    return [
        {
            "id": n.id,
            "title": n.title,
            "message": n.message,
            "type": n.type,
            "is_read": bool(n.is_read),
            "action_link": n.action_link,
            "created_at": n.created_at.isoformat() if n.created_at else None
        }
        for n in notifs
    ]

@router.put("/{notif_id}/read")
async def mark_notification_read(notif_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Notification).where(Notification.id == notif_id))
    notif = res.scalars().first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")

    notif.is_read = True
    await db.commit()
    return {"id": notif.id, "is_read": True}

@router.put("/read-all")
async def mark_all_read(db: AsyncSession = Depends(get_db)):
    user_id = 1
    await db.execute(
        update(Notification).where(Notification.user_id == user_id).values(is_read=True)
    )
    await db.commit()
    return {"message": "All notifications marked as read"}

@router.delete("/{notif_id}")
async def delete_notification(notif_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Notification).where(Notification.id == notif_id))
    notif = res.scalars().first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")

    await db.delete(notif)
    await db.commit()
    return {"message": "Notification deleted successfully"}
