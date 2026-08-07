from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.models.user import User, Badge
from app.schemas.user import UserResponse, BadgeResponse
from app.core.security import decode_access_token

router = APIRouter(prefix="/users", tags=["Users"])

def get_current_user(authorization: str = Header(None), db: Session = Depends(get_db)) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid authentication header")
    
    token = authorization.split(" ")[1]
    user_id = decode_access_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.get("/me/xp")
def get_user_xp(current_user: User = Depends(get_current_user)):
    return {"xp": current_user.xp, "streak": current_user.streak, "coins": current_user.coins}

@router.get("/me/badges", response_model=List[BadgeResponse])
def get_user_badges(current_user: User = Depends(get_current_user)):
    return current_user.badges

@router.get("/leaderboard", response_model=List[UserResponse])
def get_leaderboard(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.xp.desc()).limit(20).all()
    return users
