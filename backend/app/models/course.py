from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.db.base import Base

class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    language = Column(String, nullable=False) # e.g. python, javascript
    icon = Column(String, default="code")

    levels = relationship("Level", back_populates="course", cascade="all, delete-orphan")
    certificates = relationship("Certificate", back_populates="course")

class Level(Base):
    __tablename__ = "levels"

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    level_number = Column(Integer, nullable=False)
    title = Column(String, nullable=False)
    prompt = Column(Text, nullable=False)
    initial_code = Column(Text, nullable=False)
    solution = Column(Text, nullable=False)
    xp_reward = Column(Integer, default=50)
    coins_reward = Column(Integer, default=10)

    course = relationship("Course", back_populates="levels")
    submissions = relationship("Submission", back_populates="level")
