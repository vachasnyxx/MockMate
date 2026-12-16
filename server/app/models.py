from datetime import datetime, timezone

from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from .db import Base


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=utcnow)

    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")
    interviews = relationship("Interview", back_populates="user", cascade="all, delete-orphan")


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    filename = Column(String(255), nullable=False)
    raw_text = Column(Text, nullable=False)
    quality_score = Column(Float, nullable=False, default=0)
    ats_score = Column(Float, nullable=False, default=0)
    analysis_json = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=utcnow)

    user = relationship("User", back_populates="resumes")


class JDMatch(Base):
    __tablename__ = "jd_matches"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    role = Column(String(180), default="")
    job_description = Column(Text, nullable=False)
    result_json = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=utcnow)


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    mode = Column(String(30), nullable=False)
    difficulty = Column(String(20), default="Medium")
    source = Column(String(20), default="general")
    topic = Column(String(180), default="")
    use_voice = Column(Boolean, default=False)
    status = Column(String(20), default="active")
    target_count = Column(Integer, default=5)
    plan_json = Column(JSON, nullable=True)
    report_json = Column(JSON, nullable=True)
    overall_score = Column(Float, nullable=True)
    readiness_after = Column(Float, nullable=True)
    topic_scores = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=utcnow)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="interviews")
    turns = relationship(
        "Turn",
        back_populates="interview",
        cascade="all, delete-orphan",
        order_by="Turn.index",
    )


class Turn(Base):
    __tablename__ = "turns"

    id = Column(Integer, primary_key=True)
    interview_id = Column(Integer, ForeignKey("interviews.id"), index=True, nullable=False)
    index = Column(Integer, nullable=False, default=0)
    question = Column(Text, nullable=False)
    topic = Column(String(160), default="General")
    skill = Column(String(120), nullable=True)
    kind = Column(String(40), nullable=True)
    difficulty = Column(String(20), nullable=True)
    time_limit_sec = Column(Integer, nullable=True)
    answer = Column(Text, nullable=True)
    duration_sec = Column(Float, nullable=True)
    is_voice = Column(Boolean, default=False)
    evaluation_json = Column(JSON, nullable=True)
    relevance = Column(Float, nullable=True)
    accuracy = Column(Float, nullable=True)
    clarity = Column(Float, nullable=True)
    confidence = Column(Float, nullable=True)
    overall = Column(Float, nullable=True)
    improved_json = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=utcnow)
    answered_at = Column(DateTime, nullable=True)

    interview = relationship("Interview", back_populates="turns")


class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, index=True, nullable=False)
    content_json = Column(JSON, nullable=False)
    done_json = Column(JSON, nullable=False, default=list)
    generated_at = Column(DateTime, default=utcnow)


class DailyChallenge(Base):
    __tablename__ = "daily_challenges"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    day = Column(String(10), nullable=False)
    questions_json = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=utcnow)
