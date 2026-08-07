from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.models.submission import Certificate
from app.models.course import Course
from app.schemas.submission import CertificateResponse
from app.api.v1.users import get_current_user
from app.models.user import User

router = APIRouter(prefix="/certificates", tags=["Certificates"])

@router.get("", response_model=List[CertificateResponse])
def get_user_certificates(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    certs = db.query(Certificate).filter(Certificate.user_id == current_user.id).all()
    results = []
    for cert in certs:
        course = db.query(Course).filter(Course.id == cert.course_id).first()
        results.append({
            "id": cert.id,
            "user_id": cert.user_id,
            "course_id": cert.course_id,
            "course_title": course.title if course else "CodeQuest Quest Path",
            "certificate_code": cert.certificate_code,
            "issued_at": cert.issued_at
        })
    return results
