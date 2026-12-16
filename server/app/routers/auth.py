import re

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .. import models, security, services
from ..db import get_db

router = APIRouter(prefix="/auth", tags=["auth"])
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class RegisterIn(BaseModel):
    name: str
    email: str
    password: str


class LoginIn(BaseModel):
    email: str
    password: str


def _user_out(user: models.User) -> dict:
    return {"id": user.id, "name": user.name, "email": user.email}


@router.post("/register")
def register(payload: RegisterIn, db: Session = Depends(get_db)):
    name = (payload.name or "").strip()[:100]
    email = (payload.email or "").strip().lower()
    password = payload.password or ""
    if len(name) < 2:
        raise HTTPException(status_code=400, detail="Please enter your full name.")
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if len(password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=400, detail="An account with this email already exists.")
    user = models.User(name=name, email=email, password_hash=security.hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"token": security.create_token(user.id), "user": _user_out(user)}


@router.post("/login")
def login(payload: LoginIn, db: Session = Depends(get_db)):
    email = (payload.email or "").strip().lower()
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user or not security.verify_password(payload.password or "", user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    return {"token": security.create_token(user.id), "user": _user_out(user)}


@router.get("/me")
def me(user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    has_resume = services.latest_resume(db, user.id) is not None
    return {"user": _user_out(user), "has_resume": has_resume}
