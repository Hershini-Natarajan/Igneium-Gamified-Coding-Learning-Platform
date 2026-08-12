from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.models import User, Level, Submission
from app.schemas.schemas import SubmissionCreate, SubmissionResult, AIMentorRequest
from app.api.auth import get_current_user

router = APIRouter(tags=["Gameplay"])

@router.post("/submissions", response_model=SubmissionResult)
def submit_code(
    payload: SubmissionCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    level = db.query(Level).filter(Level.id == payload.level_id).first()
    if not level:
        raise HTTPException(status_code=404, detail="Level not found")

    # Simple mock evaluation logic (checking expected string presence)
    cleaned_code = payload.code.strip()
    passed = level.expected_output in cleaned_code

    xp_earned = 0
    if passed:
        xp_earned = level.xp_reward
        current_user.xp += xp_earned
        current_user.coins += 10
        db.commit()

    submission = Submission(
        user_id=current_user.id,
        level_id=level.id,
        code=payload.code,
        passed=passed
    )
    db.add(submission)
    db.commit()

    msg = "Quest Restored! Kingdom restored." if passed else "The Bug King defeated your code. Try again!"
    return SubmissionResult(passed=passed, message=msg, xp_earned=xp_earned)

@router.post("/ai-mentor/review")
def ai_mentor_review(payload: AIMentorRequest, current_user: User = Depends(get_current_user)):
    # Simple rule-based intelligent mentor hints
    hints = [
        "Check your syntax: Make sure all quotes and parentheses are closed properly.",
        "Remember to double-check variable names for typos.",
        "Make sure you are printing/returning the exact output requested in the quest instructions."
    ]
    return {
        "mentor_title": "Grand Wizard Mentor",
        "hint": hints[0] if "print" not in payload.code else hints[2],
        "encouragement": "Don't give up! Every bug fixed makes you a stronger coder."
    }