from pathlib import Path
import os

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def _database_url() -> str:
    """Return a SQLAlchemy URL, accepting the plain URLs given by hosted providers."""
    url = (os.getenv("DATABASE_URL") or "").strip()
    if not url:
        return f"sqlite:///{(BASE_DIR / 'mockmate.db').as_posix()}"
    # Neon, Supabase, Render and Heroku hand out postgres:// or postgresql:// URLs.
    # SQLAlchemy needs the driver name in the scheme.
    if url.startswith("postgres://"):
        url = "postgresql+psycopg://" + url[len("postgres://"):]
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


DATABASE_URL = _database_url()
JWT_SECRET = os.getenv("JWT_SECRET", "mockmate-dev-secret-change-me")
JWT_ALGORITHM = "HS256"
TOKEN_DAYS = 7
CLIENT_ORIGINS = [
    o.strip().rstrip("/")
    for o in os.getenv(
        "CLIENT_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if o.strip()
]
MAX_RESUME_CHARS = 16000

ENV = os.getenv("ENV", "development").strip().lower()
IS_PRODUCTION = ENV == "production"
DISABLE_DOCS = os.getenv("DISABLE_DOCS", "0").strip() == "1"

if IS_PRODUCTION and JWT_SECRET == "mockmate-dev-secret-change-me":
    raise RuntimeError(
        "JWT_SECRET is still the development default. Set a long random JWT_SECRET "
        "before running in production (ENV=production)."
    )
