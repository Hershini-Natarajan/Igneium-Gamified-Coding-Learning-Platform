from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    xp: int
    coins: int
    streak_days: int

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class SubmissionCreate(BaseModel):
    level_id: int
    code: str

class SubmissionResult(BaseModel):
    passed: bool
    message: str
    xp_earned: int
    feedback: Optional[str] = None

class AIMentorRequest(BaseModel):
    code: str
    problem_statement: str
    error_message: Optional[str] = ""
