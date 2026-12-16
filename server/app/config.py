from pathlib import Path
import os

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL") or f"sqlite:///{(BASE_DIR / 'mockmate.db').as_posix()}"
JWT_SECRET = os.getenv("JWT_SECRET", "mockmate-dev-secret-change-me")
JWT_ALGORITHM = "HS256"
TOKEN_DAYS = 7
CLIENT_ORIGINS = [
    o.strip()
    for o in os.getenv(
        "CLIENT_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if o.strip()
]
MAX_RESUME_CHARS = 16000
