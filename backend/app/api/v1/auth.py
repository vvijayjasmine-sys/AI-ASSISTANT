from fastapi import APIRouter, Depends, HTTPException, status, Header
from pydantic import BaseModel, EmailStr
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from app.db.session import get_db
from app.models.user import User
from app.core.security import verify_password, get_password_hash, create_access_token, decode_access_token

router = APIRouter()

class UserRegister(BaseModel):
    name: str
    email: Optional[str] = None
    username: Optional[str] = None
    password: str
    avatar: Optional[str] = None

class UserLogin(BaseModel):
    username_or_email: Optional[str] = None
    email: Optional[str] = None
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    avatar: Optional[str] = None
    bio: Optional[str] = None
    plan: Optional[str] = None

@router.post("/register")
async def register(req: UserRegister, db: AsyncSession = Depends(get_db)):
    identifier = (req.email or req.username or "").strip()
    if not identifier:
        raise HTTPException(status_code=400, detail="Username or email is required.")
    
    # Standardize email
    if "@" in identifier:
        email = identifier.lower()
    else:
        email = f"{identifier.lower()}@chatvj.ai"

    name = req.name.strip() if req.name and req.name.strip() else identifier

    # Check if user already exists
    res = await db.execute(select(User).where(or_(User.email == email, User.name == name)))
    if res.scalars().first() is not None:
        raise HTTPException(status_code=400, detail="An account with this username or email already exists.")

    avatar = req.avatar or f"https://api.dicebear.com/7.x/bottts/svg?seed={identifier}"

    new_user = User(
        email=email,
        name=name,
        hashed_password=get_password_hash(req.password),
        avatar=avatar,
        bio="AI Productivity Enthusiast",
        plan="Pro Plan"
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    token = create_access_token(new_user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "email": new_user.email,
            "name": new_user.name,
            "avatar": new_user.avatar,
            "bio": new_user.bio,
            "plan": new_user.plan
        }
    }

@router.post("/login")
async def login(req: UserLogin, db: AsyncSession = Depends(get_db)):
    identifier = (req.username_or_email or req.email or "").strip()
    if not identifier:
        raise HTTPException(status_code=400, detail="Username or email is required.")

    # Search by exact email, exact name, or matching prefix with @chatvj.ai, @panda.ai, or @perassist.ai
    search_email_chatvj = identifier.lower() if "@" in identifier else f"{identifier.lower()}@chatvj.ai"
    search_email_panda = identifier.lower() if "@" in identifier else f"{identifier.lower()}@panda.ai"
    search_email_perassist = identifier.lower() if "@" in identifier else f"{identifier.lower()}@perassist.ai"
    res = await db.execute(
        select(User).where(
            or_(
                User.email == identifier.lower(),
                User.email == search_email_chatvj,
                User.email == search_email_panda,
                User.email == search_email_perassist,
                User.name.ilike(identifier)
            )
        )
    )
    user = res.scalars().first()
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect username or password.")

    token = create_access_token(user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "avatar": user.avatar,
            "bio": user.bio,
            "plan": user.plan
        }
    }

@router.post("/guest")
async def guest_login(db: AsyncSession = Depends(get_db)):
    """
    Seamless guest login for instant demo access.
    """
    res = await db.execute(select(User).where(User.id == 1))
    user = res.scalars().first()
    if not user:
        user = User(
            id=1,
            email="alex.mercer@chatvj.ai",
            name="Alex Mercer",
            hashed_password=get_password_hash("password123"),
            avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            bio="AI SaaS Architect & Productivity Enthusiast",
            plan="Pro Plan"
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)

    token = create_access_token(user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "avatar": user.avatar,
            "bio": user.bio,
            "plan": user.plan
        }
    }

@router.get("/profile")
async def get_profile(
    authorization: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db)
):
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split("Bearer ")[1].strip()
        payload = decode_access_token(token)
        if payload and "sub" in payload:
            try:
                user_id = int(payload["sub"])
                res = await db.execute(select(User).where(User.id == user_id))
                user = res.scalars().first()
                if user:
                    return {
                        "id": user.id,
                        "email": user.email,
                        "name": user.name,
                        "avatar": user.avatar,
                        "bio": user.bio,
                        "plan": user.plan
                    }
            except Exception:
                pass
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

@router.put("/profile")
async def update_profile(
    req: UserUpdate,
    authorization: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db)
):
    user = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split("Bearer ")[1].strip()
        payload = decode_access_token(token)
        if payload and "sub" in payload:
            try:
                user_id = int(payload["sub"])
                res = await db.execute(select(User).where(User.id == user_id))
                user = res.scalars().first()
            except Exception:
                pass

    if not user:
        res = await db.execute(select(User).where(User.id == 1))
        user = res.scalars().first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
    
    if req.name is not None:
        user.name = req.name
    if req.avatar is not None:
        user.avatar = req.avatar
    if req.bio is not None:
        user.bio = req.bio
    if req.plan is not None:
        user.plan = req.plan
        
    await db.commit()
    await db.refresh(user)
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "avatar": user.avatar,
        "bio": user.bio,
        "plan": user.plan
    }

