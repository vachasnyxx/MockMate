from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import models  # noqa: F401  (ensure models are registered)
from .config import CLIENT_ORIGINS
from .db import Base, engine
from .routers import auth, insights, interview, questions, resume

Base.metadata.create_all(bind=engine)

app = FastAPI(title="MockMate API", version="1.0.0", description="AI Interview Coach backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CLIENT_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(resume.router, prefix="/api")
app.include_router(interview.router, prefix="/api")
app.include_router(insights.router, prefix="/api")
app.include_router(questions.router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "mockmate"}


@app.exception_handler(Exception)
async def unhandled_exception(_: Request, __: Exception):
    return JSONResponse(status_code=500, content={"detail": "Something went wrong on the server. Please try again."})
