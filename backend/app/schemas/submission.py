from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class SubmissionCreate(BaseModel):
    level_id: int
    code: str

class SubmissionResponse(BaseModel):
    id: int
    user_id: int
    level_id: int
    code: str
    status: str
    passed: bool
    created_at: datetime
    xp_gained: int = 0
    coins_gained: int = 0
    new_badge: Optional[str] = None

    class Config:
        from_attributes = True

class AIMentorReviewRequest(BaseModel):
    code: str
    prompt: str
    question: Optional[str] = "Can you review my code and give me a hint?"

class AIMentorReviewResponse(BaseModel):
    feedback: str
    hint: str
    suggestion: str

class CertificateResponse(BaseModel):
    id: int
    user_id: int
    course_id: int
    course_title: str
    certificate_code: str
    issued_at: datetime

    class Config:
        from_attributes = True
