from pydantic import BaseModel
from typing import List, Optional

class LevelResponse(BaseModel):
    id: int
    course_id: int
    level_number: int
    title: str
    prompt: str
    initial_code: str
    xp_reward: int
    coins_reward: int

    class Config:
        from_attributes = True

class CourseResponse(BaseModel):
    id: int
    title: str
    description: str
    language: str
    icon: str

    class Config:
        from_attributes = True

class CourseDetailResponse(CourseResponse):
    levels: List[LevelResponse] = []

    class Config:
        from_attributes = True
