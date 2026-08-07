from fastapi import APIRouter, Depends
from app.schemas.submission import AIMentorReviewRequest, AIMentorReviewResponse
from app.services.ai_service import generate_ai_feedback
from app.api.v1.users import get_current_user
from app.models.user import User

router = APIRouter(prefix="/ai-mentor", tags=["AI Mentor"])

@router.post("/review", response_model=AIMentorReviewResponse)
async def review_code(
    request: AIMentorReviewRequest,
    current_user: User = Depends(get_current_user)
):
    result = await generate_ai_feedback(request.code, request.prompt, request.question)
    return result
