from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .. import models, normalize, prompts, security, services
from ..db import get_db
from ..llm import LLMError, generate_json

router = APIRouter(tags=["insights"])


def _iso(dt):
    return dt.isoformat() if dt else None


@router.get("/dashboard")
def dashboard(user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    readiness = services.compute_readiness(db, user.id)
    completed = (
        db.query(models.Interview)
        .filter(models.Interview.user_id == user.id, models.Interview.status == "completed")
        .order_by(models.Interview.completed_at.desc(), models.Interview.id.desc())
        .all()
    )
    scores = [float(i.overall_score) for i in completed if i.overall_score is not None]
    prev = completed[1].readiness_after if len(completed) > 1 else None
    delta = round(readiness["score"] - prev) if readiness["score"] is not None and prev is not None else None

    resume = services.latest_resume(db, user.id)
    resume_brief = None
    if resume:
        a = resume.analysis_json or {}
        resume_brief = {
            "id": resume.id,
            "filename": resume.filename,
            "quality_score": resume.quality_score,
            "ats_score": resume.ats_score,
            "skills": (a.get("skills") or [])[:8],
            "missing_skills": (a.get("missing_skills") or [])[:6],
            "recommended_roles": (a.get("recommended_roles") or [])[:3],
            "created_at": _iso(resume.created_at),
        }

    challenge, challenge_error = None, None
    try:
        challenge = services.get_daily_challenge(db, user)
    except LLMError as exc:
        challenge_error = str(exc)

    latest = completed[0].report_json if completed else None
    latest_feedback = None
    if latest:
        latest_feedback = {
            "strengths": (latest.get("strengths") or [])[:3],
            "weaknesses": (latest.get("weaknesses") or [])[:3],
        }

    active = (
        db.query(models.Interview)
        .filter(models.Interview.user_id == user.id, models.Interview.status == "active")
        .order_by(models.Interview.created_at.desc(), models.Interview.id.desc())
        .first()
    )
    resume_count = db.query(models.Resume).filter(models.Resume.user_id == user.id).count()

    return {
        "user": {"name": user.name},
        "readiness": {
            "score": readiness["score"],
            "label": readiness["label"],
            "breakdown": readiness["breakdown"],
            "prev": prev,
            "delta": delta,
        },
        "stats": {
            "resumes": resume_count,
            "interviews": len(completed),
            "avg_score": round(sum(scores) / len(scores), 1) if scores else None,
            "best_score": round(max(scores), 1) if scores else None,
        },
        "resume": resume_brief,
        "recent_interviews": [services.serialize_interview_summary(i) for i in completed[:5]],
        "challenge": challenge,
        "challenge_error": challenge_error,
        "latest_feedback": latest_feedback,
        "active_interview": services.serialize_interview_summary(active) if active else None,
    }


def _comparison(prev_iv: models.Interview, last_iv: models.Interview) -> dict:
    prev_topics = prev_iv.topic_scores or {}
    last_topics = last_iv.topic_scores or {}
    common = []
    for topic, last_score in last_topics.items():
        if topic in prev_topics:
            common.append(
                {
                    "topic": topic,
                    "prev": prev_topics[topic],
                    "last": last_score,
                    "delta": round(float(last_score) - float(prev_topics[topic]), 1),
                }
            )
    common.sort(key=lambda x: x["delta"])
    p = float(prev_iv.overall_score or 0)
    l = float(last_iv.overall_score or 0)
    return {
        "last": {
            "id": last_iv.id,
            "mode_label": prompts.MODE_LABELS.get(last_iv.mode, last_iv.mode),
            "score": l,
            "date": _iso(last_iv.completed_at),
        },
        "prev": {
            "id": prev_iv.id,
            "mode_label": prompts.MODE_LABELS.get(prev_iv.mode, prev_iv.mode),
            "score": p,
            "date": _iso(prev_iv.completed_at),
        },
        "improvement_pct": round(((l - p) / max(p, 1.0)) * 100, 1),
        "topics": common,
        "new_topics": [t for t in last_topics if t not in prev_topics],
        "dropped_topics": [t for t in prev_topics if t not in last_topics],
    }


@router.get("/progress")
def progress(user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    readiness = services.compute_readiness(db, user.id)
    completed = (
        db.query(models.Interview)
        .filter(models.Interview.user_id == user.id, models.Interview.status == "completed")
        .order_by(models.Interview.completed_at.asc(), models.Interview.id.asc())
        .all()
    )
    if not completed:
        return {"empty": True, "readiness": readiness}

    scores = [float(i.overall_score or 0) for i in completed]
    history = [
        {
            "id": i.id,
            "label": f"Interview {n + 1}",
            "mode": i.mode,
            "mode_label": prompts.MODE_LABELS.get(i.mode, i.mode),
            "difficulty": i.difficulty,
            "score": i.overall_score,
            "readiness": i.readiness_after,
            "date": _iso(i.completed_at),
        }
        for n, i in enumerate(completed)
    ]
    comparison = _comparison(completed[-2], completed[-1]) if len(completed) >= 2 else None

    counts = services.weak_topic_counts(db, user.id)
    recurring = [
        {"topic": k, "count": v}
        for k, v in sorted(counts.items(), key=lambda x: (-x[1], x[0]))
        if v >= 2
    ][:8]

    mistakes: list[str] = []
    for i in reversed(completed):
        for m in (i.report_json or {}).get("repeated_mistakes", []) or []:
            if m not in mistakes:
                mistakes.append(m)

    prev_readiness = completed[-2].readiness_after if len(completed) >= 2 else None
    latest_readiness = completed[-1].readiness_after
    delta = round(latest_readiness - prev_readiness) if prev_readiness is not None and latest_readiness is not None else None
    resume = services.latest_resume(db, user.id)

    return {
        "empty": False,
        "readiness": {
            "score": readiness["score"],
            "label": readiness["label"],
            "prev": prev_readiness,
            "delta": delta,
        },
        "stats": {
            "interviews": len(completed),
            "avg_score": round(sum(scores) / len(scores), 1),
            "best_score": round(max(scores), 1),
            "first_score": round(scores[0], 1),
        },
        "history": history,
        "interviews": [services.serialize_interview_summary(i) for i in reversed(completed)],
        "comparison": comparison,
        "recurring_weak_topics": recurring,
        "repeated_mistakes": mistakes[:6],
        "resume_quality": round(resume.quality_score) if resume else None,
    }


class TaskIn(BaseModel):
    task_id: str
    done: bool


@router.get("/roadmap")
def get_roadmap(refresh: bool = False, user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    row = db.query(models.Roadmap).filter(models.Roadmap.user_id == user.id).first()
    if row and not refresh:
        return {"content": row.content_json, "done": row.done_json or [], "generated_at": _iso(row.generated_at)}

    resume = services.latest_resume(db, user.id)
    analysis = resume.analysis_json if resume else None
    completed = (
        db.query(models.Interview)
        .filter(models.Interview.user_id == user.id, models.Interview.status == "completed")
        .order_by(models.Interview.completed_at.desc(), models.Interview.id.desc())
        .limit(5)
        .all()
    )
    scores = [float(i.overall_score) for i in completed if i.overall_score is not None]
    avg_scores = {"overall": round(sum(scores) / len(scores), 1)} if scores else {}
    feedback: list[str] = []
    for i in completed[:3]:
        rep = i.report_json or {}
        feedback += (rep.get("weaknesses") or [])[:2] + (rep.get("recommended_next") or [])[:1]
    target_role = ", ".join(((analysis or {}).get("recommended_roles") or [])[:1])

    try:
        raw = generate_json(
            prompts.roadmap_prompt(
                profile_text=services.profile_brief(analysis, 1400),
                missing_skills=(analysis or {}).get("missing_skills") or [],
                weak_topics=services.weak_topics(db, user.id),
                avg_scores=avg_scores,
                recent_feedback=feedback,
                target_role=target_role,
            ),
            system="You are a pragmatic placement coach. Return only valid JSON.",
            temperature=0.55,
        )
        content = normalize.normalize_roadmap(raw)
    except LLMError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    if row:
        row.content_json = content
        row.done_json = []
        row.generated_at = models.utcnow()
    else:
        row = models.Roadmap(user_id=user.id, content_json=content, done_json=[])
        db.add(row)
    db.commit()
    db.refresh(row)
    return {"content": row.content_json, "done": row.done_json or [], "generated_at": _iso(row.generated_at)}


@router.patch("/roadmap/tasks")
def toggle_task(payload: TaskIn, user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    row = db.query(models.Roadmap).filter(models.Roadmap.user_id == user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Generate your roadmap first.")
    valid = set()
    for di, day in enumerate((row.content_json or {}).get("daily_plan") or []):
        for ti, _ in enumerate(day.get("tasks") or []):
            valid.add(f"{di}-{ti}")
    if payload.task_id not in valid:
        raise HTTPException(status_code=400, detail="Unknown task.")
    done = [d for d in (row.done_json or []) if d != payload.task_id]
    if payload.done:
        done.append(payload.task_id)
    row.done_json = done
    db.commit()
    return {"done": done}
