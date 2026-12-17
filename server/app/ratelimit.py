"""Small per-IP rate limiter for the public deployment.

The app runs as a single Render instance, so an in-process limiter is enough.
If the API is ever scaled to multiple instances, replace the buckets with Redis.
"""
import os
import threading
import time
from collections import defaultdict, deque

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse


def _int_env(name: str, default: int) -> int:
    try:
        return max(1, int(os.getenv(name, "") or default))
    except (TypeError, ValueError):
        return default


ENABLED = os.getenv("RATE_LIMIT_ENABLED", "1").strip() != "0"
GENERAL_LIMIT = _int_env("RATE_LIMIT_GENERAL", 300)
GENERAL_WINDOW = _int_env("RATE_LIMIT_GENERAL_WINDOW", 60)
AUTH_LIMIT = _int_env("RATE_LIMIT_AUTH", 20)
AUTH_WINDOW = _int_env("RATE_LIMIT_AUTH_WINDOW", 600)
AI_LIMIT = _int_env("RATE_LIMIT_AI", 120)
AI_WINDOW = _int_env("RATE_LIMIT_AI_WINDOW", 3600)


def _is_ai_request(method: str, path: str) -> bool:
    """Endpoints that call Gemini (and therefore cost quota)."""
    if path in ("/api/resume/analyze", "/api/resume/jd-match"):
        return True
    if path.startswith("/api/interviews"):
        return method == "POST" or path.endswith("/next")
    if method == "GET" and path in ("/api/dashboard", "/api/insights/roadmap"):
        return True
    return False


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        self._buckets = defaultdict(deque)
        self._lock = threading.Lock()
        self._seen = 0

    async def dispatch(self, request, call_next):
        if not ENABLED or not request.url.path.startswith("/api/"):
            return await call_next(request)

        path = request.url.path
        method = request.method.upper()
        ip = self._client_ip(request)

        checks = [(GENERAL_LIMIT, GENERAL_WINDOW, "minute")]
        if path.startswith("/api/auth/"):
            checks.append((AUTH_LIMIT, AUTH_WINDOW, "auth"))
        if _is_ai_request(method, path):
            checks.append((AI_LIMIT, AI_WINDOW, "ai"))

        retry_after = 0
        with self._lock:
            now = time.monotonic()
            self._seen += 1
            for limit, window, scope in checks:
                bucket = self._buckets[(scope, ip)]
                while bucket and now - bucket[0] >= window:
                    bucket.popleft()
                if len(bucket) >= limit:
                    retry_after = max(retry_after, int(window - (now - bucket[0])) + 1)
                else:
                    bucket.append(now)
            if self._seen % 1000 == 0:
                self._prune(now)

        if retry_after:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please wait a moment and try again."},
                headers={"Retry-After": str(retry_after)},
            )
        return await call_next(request)

    @staticmethod
    def _client_ip(request) -> str:
        forwarded = request.headers.get("x-forwarded-for", "")
        if forwarded:
            return forwarded.split(",")[0].strip()
        real = request.headers.get("x-real-ip", "").strip()
        if real:
            return real
        return request.client.host if request.client else "unknown"

    def _prune(self, now: float) -> None:
        stale = [k for k, q in self._buckets.items() if not q or now - q[-1] > 3600]
        for key in stale:
            del self._buckets[key]
