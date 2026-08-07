from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import uuid
from app.db.session import get_db
from app.models.user import User, Badge
from app.models.course import Level, Course
from app.models.submission import Submission, Certificate
from app.schemas.submission import SubmissionCreate, SubmissionResponse
from app.api.v1.users import get_current_user

router = APIRouter(prefix="/submissions", tags=["Submissions"])

@router.post("", response_model=SubmissionResponse)
def submit_level(
    submission_in: SubmissionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    level = db.query(Level).filter(Level.id == submission_in.level_id).first()
    if not level:
        raise HTTPException(status_code=404, detail="Level not found")

    # Simple validation heuristic
    code_text = submission_in.code.strip()
    passed = len(code_text) > 10 and ("return" in code_text or "print" in code_text or "console.log" in code_text or "=" in code_text)

    submission = Submission(
        user_id=current_user.id,
        level_id=level.id,
        code=submission_in.code,
        status="ACCEPTED" if passed else "REJECTED",
        passed=passed
    )
    db.add(submission)

    xp_gained = 0
    coins_gained = 0
    new_badge_name = None

    if passed:
        xp_gained = level.xp_reward
        coins_gained = level.coins_reward
        current_user.xp += xp_gained
        current_user.coins += coins_gained
        current_user.streak += 1

        # Check if user unlocked a badge
        if current_user.xp >= 300 and not any(b.name == "Code Master" for b.name in current_user.badges):
            badge = Badge(user_id=current_user.id, name="Code Master", description="Earned 300+ XP in CodeQuest", icon="🏆")
            db.add(badge)
            new_badge_name = "Code Master"

        # Check for Course completion & certificate award
        course_levels = db.query(Level).filter(Level.course_id == level.course_id).all()
        passed_level_ids = [s.level_id for s in current_user.submissions if s.passed]
        passed_level_ids.append(level.id)

        all_completed = all(l.id in passed_level_ids for l in course_levels)
        if all_completed:
            existing_cert = db.query(Certificate).filter(
                Certificate.user_id == current_user.id, 
                Certificate.course_id == level.course_id
            ).first()
            if not existing_cert:
                cert = Certificate(
                    user_id=current_user.id,
                    course_id=level.course_id,
                    certificate_code=f"CQ-{uuid.uuid4().hex[:8].upper()}"
                )
                db.add(cert)

    db.commit()
    db.refresh(submission)

    return {
        "id": submission.id,
        "user_id": submission.user_id,
        "level_id": submission.level_id,
        "code": submission.code,
        "status": submission.status,
        "passed": submission.passed,
        "created_at": submission.created_at,
        "xp_gained": xp_gained,
        "coins_gained": coins_gained,
        "new_badge": new_badge_name
    }
