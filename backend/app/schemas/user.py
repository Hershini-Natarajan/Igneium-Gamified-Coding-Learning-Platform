from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class BadgeResponse(BaseModel):
    id: int
    name: str
    description: str
    icon: str
    earned_at: datetime

    class Config:
        from_attributes = True

class UserResponse(UserBase):
    id: int
    xp: int
    streak: int
    coins: int
    avatar: str
    created_at: datetime
    badges: List[BadgeResponse] = []

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
