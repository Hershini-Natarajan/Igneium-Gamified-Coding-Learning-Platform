from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db.session import Base, engine, SessionLocal
from app.models.models import Course, Level
from app.api import auth, gameplay

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CodeQuest API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(gameplay.router)

@app.on_event("startup")
def seed_data():
    db = SessionLocal()
    if not db.query(Course).first():
        python_course = Course(
            name="Python Kingdom", 
            kingdom="Snake Empire", 
            description="Free the kingdom from Bug King's spell!"
        )
        db.add(python_course)
        db.commit()
        db.refresh(python_course)

        level_1 = Level(
            course_id=python_course.id,
            title="The Awakening Spell",
            order=1,
            problem_statement="Write a Python script that outputs 'Hello, CodeQuest!' to restore light.",
            starter_code="print('')",
            expected_output="Hello, CodeQuest!",
            xp_reward=100
        )
        db.add(level_1)
        db.commit()
    db.close()

@app.get("/")
def root():
    return {"message": "Welcome to CodeQuest Backend API!"}
