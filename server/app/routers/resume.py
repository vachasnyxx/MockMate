import io
import re
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .. import config, llm, models, normalize, prompts, security, services
from ..db import get_db

router = APIRouter(prefix="/resume", tags=["resume"])
ALLOWED_EXT = {".pdf", ".docx"}
MAX_BYTES = 5 * 1024 * 1024


class JDIn(BaseModel):
    job_description: str
    role: str = ""


def extract_text(filename: str, data: bytes) -> str:
    ext = Path(filename or "").suffix.lower()
    if ext not in ALLOWED_EXT:
        raise HTTPException(status_code=400, detail="Unsupported file. Please upload a PDF or DOCX resume.")
    try:
        if ext == ".pdf":
            import pymupdf

            doc = pymupdf.open(stream=data, filetype="pdf")
            text = "\n".join(page.get_text() for page in doc)
            doc.close()
        else:
            from docx import Document

            d = Document(io.BytesIO(data))
            parts = [p.text for p in d.paragraphs]
            for table in d.tables:
                for row in table.rows:
                    parts.append(" | ".join(cell.text for cell in row.cells))
            text = "\n".join(parts)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read this file. Make sure it is a valid, uncorrupted PDF or DOCX.")
    text = re.sub(r"\n{3,}", "\n\n", text or "").strip()
    if len(text) < 60:
        raise HTTPException(
            status_code=400,
            detail="Couldn't extract readable text from this file. If it is a scanned image, upload a text-based PDF or DOCX.",
        )
    return text[: config.MAX_RESUME_CHARS]


def _iso(dt):
    return dt.isoformat() if dt else None


@router.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    user: models.User = Depends(security.get_current_user),
    db: Session = Depends(get_db),
):
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="File is too large. Maximum size is 5 MB.")
    text = extract_text(file.filename, data)
    try:
        raw = llm.generate_json(
            prompts.resume_prompt(text),
            system="You are an expert resume reviewer and ATS analyst. Return only valid JSON.",
            temperature=0.3,
        )
    except llm.LLMError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    analysis = normalize.normalize_resume(raw)
    resume = models.Resume(
        user_id=user.id,
        filename=(file.filename or "resume")[:200],
        raw_text=text,
        quality_score=analysis["quality_score"],
        ats_score=analysis["ats_score"],
        analysis_json=analysis,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return {
        "resume_id": resume.id,
        "filename": resume.filename,
        "created_at": _iso(resume.created_at),
        "analysis": analysis,
    }


@router.get("/latest")
def latest(user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    resume = services.latest_resume(db, user.id)
    if not resume:
        return {"analysis": None}
    return {
        "resume_id": resume.id,
        "filename": resume.filename,
        "created_at": _iso(resume.created_at),
        "analysis": resume.analysis_json,
    }


@router.post("/jd-match")
def jd_match(payload: JDIn, user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    jd = (payload.job_description or "").strip()
    role = (payload.role or "").strip()[:150]
    if len(jd) < 30:
        raise HTTPException(status_code=400, detail="Paste the full job description (at least a few lines).")
    resume = services.latest_resume(db, user.id)
    if not resume:
        raise HTTPException(status_code=400, detail="Analyze your resume first so we can compare it with the job.")
    try:
        raw = llm.generate_json(
            prompts.jd_match_prompt(services.profile_brief(resume.analysis_json, 2500), jd, role),
            system="You are a precise technical recruiter. Return only valid JSON.",
            temperature=0.3,
        )
    except llm.LLMError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    result = normalize.normalize_jd(raw, role)
    match = models.JDMatch(
        user_id=user.id,
        resume_id=resume.id,
        role=result["role"],
        job_description=jd[:6000],
        result_json=result,
    )
    db.add(match)
    db.commit()
    return {"resume_id": resume.id, "result": result}
