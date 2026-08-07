from fastapi import APIRouter
from app.api.v1 import auth, users, courses, submissions, ai_mentor, certificates

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(courses.router)
api_router.include_router(submissions.router)
api_router.include_router(ai_mentor.router)
api_router.include_router(certificates.router)
