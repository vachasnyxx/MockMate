import re
from datetime import date

from sqlalchemy.orm import Session

from . import models, prompts
from .llm import generate_json
from .normalize import normalize_challenge

FILLERS = ["um", "uh", "umm", "uhh", "erm", "like", "basically", "actually", "literally", "you know", "i mean"]
HEDGES = ["i think", "maybe", "probably", "not sure", "might be", "i guess", "i feel like", "hopefully", "perhaps", "sort of", "kind of"]


def speech_metrics(answer: str, duration_sec: float | None) -> dict:
    text = (answer or "").strip()
    words = len(re.findall(r"[A-Za-z0-9']+", text))
    if words == 0:
        return {"words": 0, "wpm": 0, "fillers": 0, "hedges": 0, "heuristic_confidence": 0}
    lower = text.lower()
    fillers = sum(len(re.findall(r"\b" + re.escape(f) + r"\b", lower)) for f in FILLERS)
    hedges = sum(len(re.findall(r"\b" + re.escape(h) + r"\b", lower)) for h in HEDGES)
    dur = duration_sec if duration_sec and duration_sec >= 3 else max(words / 2.3, 1)
    wpm = round(words / (dur / 60))
    score = 68.0
    score += min(words, 70) * 0.24
    if words < 12:
        score -= 20
    elif words < 25:
        score -= 8
    score -= min(fillers * 4, 20)
    score -= min(hedges * 3, 15)
    if 95 <= wpm <= 175:
        score += 8
    elif wpm < 60:
        score -= 8
    elif wpm > 215:
        score -= 6
    return {
        "words": words,
        "wpm": wpm,
        "fillers": fillers,
        "hedges": hedges,
        "heuristic_confidence": int(round(max(0, min(100, score)))),
    }


def latest_resume(db: Session, user_id: int) -> models.Resume | None:
    return (
        db.query(models.Resume)
        .filter(models.Resume.user_id == user_id)
        .order_by(models.Resume.created_at.desc(), models.Resume.id.desc())
        .first()
    )


def profile_brief(analysis: dict | None, limit: int = 2200) -> str:
    if not analysis:
        return "No resume on file."
    lines = []
    if analysis.get("summary"):
        lines.append("Summary: " + analysis["summary"])
    if analysis.get("recommended_roles"):
        lines.append("Target roles: " + ", ".join(analysis["recommended_roles"]))
    if analysis.get("skills"):
        lines.append("Skills: " + ", ".join(analysis["skills"]))
    projects = analysis.get("projects") or []
    if projects:
        lines.append("Projects:")
        for p in projects[:4]:
            tech = ", ".join(p.get("technologies") or [])
            lines.append(f"- {p.get('title', '')}: {p.get('description', '')}" + (f" (Tech: {tech})" if tech else ""))
    exp = analysis.get("experience") or []
    if exp:
        lines.append("Experience:")
        for e in exp[:3]:
            lines.append(f"- {e.get('role', '')} at {e.get('company', '')} ({e.get('duration', '')})")
    edu = analysis.get("education") or []
    if edu:
        lines.append(
            "Education: " + "; ".join(f"{e.get('degree', '')}, {e.get('institution', '')}" for e in edu[:2])
        )
    return "\n".join(lines)[:limit]


def weak_topic_counts(db: Session, user_id: int) -> dict[str, int]:
    counts: dict[str, int] = {}
    rows = (
        db.query(models.Interview.report_json)
        .filter(
            models.Interview.user_id == user_id,
            models.Interview.status == "completed",
            models.Interview.report_json.isnot(None),
        )
        .all()
    )
    for (rep,) in rows:
        for t in (rep or {}).get("weak_topics", []) or []:
            t = str(t).strip()
            if t:
                counts[t] = counts.get(t, 0) + 1
    return counts


def weak_topics(db: Session, user_id: int) -> list[str]:
    counts = weak_topic_counts(db, user_id)
    return [t for t, _ in sorted(counts.items(), key=lambda x: (-x[1], x[0]))]


def readiness_label(score: int | None) -> str:
    if score is None:
        return "Not started"
    if score >= 85:
        return "Interview Ready"
    if score >= 70:
        return "Strong"
    if score >= 50:
        return "Getting There"
    return "Needs Practice"


def compute_readiness(db: Session, user_id: int) -> dict:
    resume = latest_resume(db, user_id)
    interviews = (
        db.query(models.Interview)
        .filter(models.Interview.user_id == user_id, models.Interview.status == "completed")
        .order_by(models.Interview.completed_at.desc(), models.Interview.id.desc())
        .limit(5)
        .all()
    )
    rq = round(resume.quality_score) if resume else None
    scores = [float(i.overall_score) for i in interviews if i.overall_score is not None]
    avg_iv = round(sum(scores) / len(scores), 1) if scores else None
    if avg_iv is not None and rq is not None:
        score = round(0.6 * avg_iv + 0.4 * rq)
    elif avg_iv is not None:
        score = round(avg_iv)
    elif rq is not None:
        score = round(rq)
    else:
        score = None
    return {
        "score": score,
        "label": readiness_label(score),
        "breakdown": {"resume": rq, "interviews": avg_iv, "interviews_count": len(scores)},
    }


def serialize_turn(t: models.Turn) -> dict:
    return {
        "id": t.id,
        "index": t.index,
        "question": t.question,
        "topic": t.topic,
        "skill": t.skill,
        "kind": t.kind,
        "difficulty": t.difficulty,
        "time_limit_sec": t.time_limit_sec,
        "answered": t.answered_at is not None,
        "answer": t.answer,
        "duration_sec": t.duration_sec,
        "is_voice": bool(t.is_voice),
        "evaluation": t.evaluation_json,
        "improved": t.improved_json,
    }


def _iso(dt):
    return dt.isoformat() if dt else None


def serialize_interview_summary(i: models.Interview) -> dict:
    return {
        "id": i.id,
        "mode": i.mode,
        "mode_label": prompts.MODE_LABELS.get(i.mode, i.mode),
        "difficulty": i.difficulty,
        "source": i.source,
        "topic": i.topic,
        "use_voice": bool(i.use_voice),
        "status": i.status,
        "target_count": i.target_count,
        "answered_count": len([t for t in i.turns if t.answered_at is not None]),
        "overall_score": i.overall_score,
        "readiness_after": i.readiness_after,
        "created_at": _iso(i.created_at),
        "completed_at": _iso(i.completed_at),
        "weak_topics": ((i.report_json or {}).get("weak_topics") or [])[:6],
    }


def get_daily_challenge(db: Session, user: models.User) -> dict:
    today = date.today().isoformat()
    row = (
        db.query(models.DailyChallenge)
        .filter(models.DailyChallenge.user_id == user.id, models.DailyChallenge.day == today)
        .order_by(models.DailyChallenge.id.desc())
        .first()
    )
    if row:
        return {"day": today, "questions": row.questions_json}
    resume = latest_resume(db, user.id)
    data = generate_json(
        prompts.challenge_prompt(
            profile_text=profile_brief(resume.analysis_json if resume else None, 1500),
            weak_topics=weak_topics(db, user.id),
        ),
        temperature=0.85,
    )
    questions = normalize_challenge(data)
    row = models.DailyChallenge(user_id=user.id, day=today, questions_json=questions)
    db.add(row)
    db.commit()
    return {"day": today, "questions": questions}


def stress_difficulty(index: int, total: int) -> str:
    third = max(1, total // 3)
    if index < third:
        return "Easy"
    if index < third * 2:
        return "Medium"
    return "Hard"


STRESS_TIME_LIMITS = {"Easy": 45, "Medium": 32, "Hard": 22}
POST_ANSWER_PAUSE = 1400
