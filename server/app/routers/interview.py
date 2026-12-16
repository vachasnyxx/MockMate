from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .. import models, normalize, prompts, security, services
from ..db import get_db
from ..llm import LLMError, generate_json

router = APIRouter(prefix="/interviews", tags=["interviews"])

MODE_TARGETS = {"hr": 5, "technical": 5, "managerial": 5, "project": 5, "stress": 6, "challenge": 5}
DIFFICULTIES = ("Easy", "Medium", "Hard")


class CreateIn(BaseModel):
    mode: str
    difficulty: str = "Medium"
    source: str = "general"
    topic: str = ""
    use_voice: bool = False


class AnswerIn(BaseModel):
    answer: str = ""
    duration_sec: float = 0
    is_voice: bool = False


def get_owned(db: Session, user: models.User, interview_id: int) -> models.Interview:
    iv = db.get(models.Interview, interview_id)
    if not iv or iv.user_id != user.id:
        raise HTTPException(status_code=404, detail="Interview not found.")
    return iv


def format_history(turns: list[models.Turn]) -> str:
    lines = []
    for t in turns:
        ev = t.evaluation_json or {}
        ans = (t.answer or "").strip()
        snippet = ans[:480] + ("..." if len(ans) > 480 else "")
        lines.append(f"Q{t.index + 1} [{t.topic} | {t.difficulty or ''}]: {t.question}")
        lines.append(f"A: {snippet or '(no answer)'}")
        if ev:
            gaps = ", ".join(ev.get("missing_points") or []) or "none noted"
            imps = ", ".join(ev.get("improvements") or []) or "none noted"
            lines.append(
                f"Eval: overall {ev.get('overall')}/100 (relevance {ev.get('relevance')}, accuracy {ev.get('technical_accuracy')}, "
                f"clarity {ev.get('clarity')}). Gaps: {gaps}. Improvements: {imps}."
            )
    return "\n".join(lines)[-6000:]


def format_full_transcript(turns: list[models.Turn]) -> str:
    parts = []
    for t in turns:
        ev = t.evaluation_json or {}
        gaps = ", ".join(ev.get("missing_points") or []) or "none noted"
        imps = ", ".join(ev.get("improvements") or []) or "none noted"
        parts.append(
            f"Q{t.index + 1} [{t.topic} | {t.difficulty or ''}] (skill tested: {t.skill or 'n/a'}): {t.question}\n"
            f"Candidate: {t.answer or ''}\n"
            f"Scores: overall {ev.get('overall')}, relevance {ev.get('relevance')}, technical_accuracy {ev.get('technical_accuracy')}, "
            f"clarity {ev.get('clarity')}, confidence {ev.get('confidence')}.\n"
            f"Feedback: {ev.get('feedback', '')}\nMissing: {gaps}. Improvements: {imps}."
        )
    return "\n\n".join(parts)[-9000:]


@router.post("")
def create_interview(payload: CreateIn, user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    mode = (payload.mode or "").strip().lower()
    if mode not in MODE_TARGETS:
        raise HTTPException(status_code=400, detail="Invalid interview mode.")
    resume = services.latest_resume(db, user.id)
    source = (payload.source or "general").strip().lower()
    topic = (payload.topic or "").strip()[:120]
    difficulty = (payload.difficulty or "Medium").strip().capitalize()
    plan = None

    if mode == "challenge":
        try:
            challenge = services.get_daily_challenge(db, user)
        except LLMError as exc:
            raise HTTPException(status_code=503, detail=str(exc))
        plan = challenge["questions"][:5]
        difficulty, source, topic = "Mixed", "general", "Today's AI Challenge"
    else:
        if difficulty not in DIFFICULTIES:
            difficulty = "Medium"
        if source not in ("resume", "topic", "general"):
            source = "general"
        if mode == "project":
            if not resume:
                raise HTTPException(status_code=400, detail="Upload and analyze your resume first to start a Project Deep-Dive.")
            source = "resume"
        if mode == "stress":
            difficulty = "Auto"
        if source == "resume" and not resume:
            if mode == "technical":
                raise HTTPException(status_code=400, detail="Analyze your resume first, or choose a topic to practise.")
            source = "general"
        if source == "topic" and not topic:
            raise HTTPException(status_code=400, detail="Choose or type a topic to practise.")

    iv = models.Interview(
        user_id=user.id,
        mode=mode,
        difficulty=difficulty,
        source=source,
        topic=topic,
        use_voice=bool(payload.use_voice),
        status="active",
        target_count=MODE_TARGETS[mode],
        plan_json=plan,
    )
    db.add(iv)
    db.commit()
    db.refresh(iv)
    return services.serialize_interview_summary(iv)


@router.get("")
def list_interviews(status: str | None = None, user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    q = db.query(models.Interview).filter(models.Interview.user_id == user.id)
    if status:
        q = q.filter(models.Interview.status == status)
    items = q.order_by(models.Interview.created_at.desc(), models.Interview.id.desc()).limit(50).all()
    return {"interviews": [services.serialize_interview_summary(i) for i in items]}


@router.get("/{iid}")
def get_interview(iid: int, user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    iv = get_owned(db, user, iid)
    data = services.serialize_interview_summary(iv)
    data["turns"] = [services.serialize_turn(t) for t in iv.turns]
    data["report"] = iv.report_json
    return data


@router.get("/{iid}/next")
def next_question(iid: int, user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    iv = get_owned(db, user, iid)
    if iv.status == "completed":
        return {"done": True, "completed": True}
    turns = list(iv.turns)

    if turns and turns[-1].answered_at is None:
        return {
            "done": False,
            "turn": services.serialize_turn(turns[-1]),
            "question_number": turns[-1].index + 1,
            "total": iv.target_count,
        }
    if len(turns) >= iv.target_count:
        return {"done": True}

    number = len(turns) + 1
    default_topic = iv.topic or prompts.MODE_LABELS.get(iv.mode, "Interview")

    if iv.mode == "challenge":
        plan = iv.plan_json or []
        if len(turns) >= len(plan):
            return {"done": True}
        item = plan[len(turns)]
        if not (item or {}).get("question"):
            return {"done": True}
        q = {
            "question": item["question"],
            "topic": item.get("topic") or "General",
            "skill": None,
            "kind": "challenge",
            "difficulty": item.get("difficulty") or "Medium",
        }
    else:
        resume = services.latest_resume(db, user.id)
        profile_text = services.profile_brief(resume.analysis_json, 2000) if (resume and iv.source == "resume") else ""
        expected_diff = services.stress_difficulty(number - 1, iv.target_count) if iv.mode == "stress" else iv.difficulty
        asked_topics = [t.topic for t in turns if t.topic]
        try:
            raw = generate_json(
                prompts.next_question_prompt(
                    mode=iv.mode,
                    difficulty=expected_diff,
                    number=number,
                    total=iv.target_count,
                    profile_text=profile_text,
                    topic=iv.topic if iv.source == "topic" else "",
                    history=format_history(turns),
                    asked_topics=asked_topics,
                ),
                system="You are an expert interviewer. Return only valid JSON.",
                temperature=0.75,
            )
        except LLMError as exc:
            raise HTTPException(status_code=503, detail=str(exc))
        q = normalize.normalize_question(raw, default_topic=default_topic, default_difficulty=expected_diff)
        if q is None:
            q = {
                "question": "Tell me about a project you are proud of and explain your role in it.",
                "topic": default_topic,
                "skill": None,
                "kind": "core",
                "difficulty": expected_diff,
            }
        q["difficulty"] = expected_diff if iv.mode == "stress" or q["difficulty"] not in DIFFICULTIES else q["difficulty"]

    time_limit = services.STRESS_TIME_LIMITS.get(q["difficulty"], 35) if iv.mode == "stress" else None
    turn = models.Turn(
        interview_id=iv.id,
        index=len(turns),
        question=q["question"],
        topic=q["topic"],
        skill=q.get("skill"),
        kind=q["kind"],
        difficulty=q["difficulty"],
        time_limit_sec=time_limit,
    )
    db.add(turn)
    db.commit()
    db.refresh(turn)
    return {
        "done": False,
        "turn": services.serialize_turn(turn),
        "question_number": number,
        "total": iv.target_count,
    }


@router.post("/{iid}/answer")
def submit_answer(iid: int, payload: AnswerIn, user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    iv = get_owned(db, user, iid)
    if iv.status == "completed":
        raise HTTPException(status_code=400, detail="This interview is already completed.")
    turn = next((t for t in reversed(iv.turns) if t.answered_at is None), None)
    if turn is None:
        raise HTTPException(status_code=400, detail="There is no pending question to answer.")

    answer = (payload.answer or "").strip()[:4000]
    duration = max(0.0, min(float(payload.duration_sec or 0), 3600.0))
    metrics = services.speech_metrics(answer, duration)

    if len(answer) < 2:
        evaluation = normalize.empty_evaluation(metrics)
    else:
        try:
            raw = generate_json(
                prompts.evaluate_prompt(
                    question=turn.question,
                    topic=turn.topic,
                    mode=iv.mode,
                    difficulty=turn.difficulty or iv.difficulty,
                    skill=turn.skill or "",
                    answer=answer,
                    metrics=metrics,
                ),
                system="You are a strict but fair interview evaluator. Return only valid JSON.",
                temperature=0.2,
            )
        except LLMError as exc:
            raise HTTPException(status_code=503, detail=str(exc))
        evaluation = normalize.normalize_evaluation(raw, metrics)

    turn.answer = answer
    turn.duration_sec = duration
    turn.is_voice = bool(payload.is_voice)
    turn.evaluation_json = evaluation
    turn.relevance = evaluation["relevance"]
    turn.accuracy = evaluation["technical_accuracy"]
    turn.clarity = evaluation["clarity"]
    turn.confidence = evaluation["confidence"]
    turn.overall = evaluation["overall"]
    turn.answered_at = models.utcnow()
    db.commit()
    db.refresh(turn)
    db.refresh(iv)
    return {
        "turn_id": turn.id,
        "evaluation": evaluation,
        "has_next": len(iv.turns) < iv.target_count,
        "answered_count": len([t for t in iv.turns if t.answered_at is not None]),
        "total": iv.target_count,
    }


@router.post("/{iid}/finish")
def finish_interview(iid: int, user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    iv = get_owned(db, user, iid)
    if iv.status == "completed" and iv.report_json:
        return {"id": iv.id, "report": iv.report_json}

    answered = [t for t in iv.turns if t.answered_at is not None and t.evaluation_json]
    if not answered:
        raise HTTPException(status_code=400, detail="Answer at least one question before finishing.")

    resume = services.latest_resume(db, user.id)
    used_resume = iv.source == "resume" and resume is not None
    analysis = resume.analysis_json if used_resume else None
    claimed = list((analysis or {}).get("skills") or []) if used_resume else []

    try:
        raw = generate_json(
            prompts.report_prompt(
                mode=iv.mode,
                difficulty=iv.difficulty,
                profile_text=services.profile_brief(analysis, 1600) if analysis else "",
                transcript=format_full_transcript(answered),
                claimed_skills=claimed,
            ),
            system="You are an experienced interview coach. Return only valid JSON.",
            temperature=0.4,
        )
    except LLMError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    rep = normalize.normalize_report(raw)
    overall = round(sum(float(t.overall or 0) for t in answered) / len(answered), 1)
    averages = {
        "relevance": round(sum(float(t.relevance or 0) for t in answered) / len(answered), 1),
        "technical_accuracy": round(sum(float(t.accuracy or 0) for t in answered) / len(answered), 1),
        "clarity": round(sum(float(t.clarity or 0) for t in answered) / len(answered), 1),
        "confidence": round(sum(float(t.confidence or 0) for t in answered) / len(answered), 1),
    }
    grouped: dict[str, list[float]] = {}
    for t in answered:
        grouped.setdefault(t.topic or "General", []).append(float(t.overall or 0))
    topic_scores = {k: round(sum(v) / len(v), 1) for k, v in grouped.items()}

    iv.status = "completed"
    iv.completed_at = models.utcnow()
    iv.overall_score = overall
    iv.topic_scores = topic_scores
    db.flush()

    readiness = services.compute_readiness(db, user.id)
    iv.readiness_after = readiness["score"]
    report = {
        **rep,
        "overall_score": overall,
        "averages": averages,
        "topic_scores": topic_scores,
        "readiness": readiness,
        "answered_count": len(answered),
        "total_questions": iv.target_count,
    }
    iv.report_json = report
    db.commit()
    return {"id": iv.id, "report": report}


@router.post("/{iid}/turns/{tid}/improve")
def improve_answer(iid: int, tid: int, user: models.User = Depends(security.get_current_user), db: Session = Depends(get_db)):
    iv = get_owned(db, user, iid)
    turn = db.get(models.Turn, tid)
    if not turn or turn.interview_id != iv.id:
        raise HTTPException(status_code=404, detail="Question not found.")
    if not turn.answered_at or not (turn.answer or "").strip():
        raise HTTPException(status_code=400, detail="There is no answer to improve for this question.")
    if turn.improved_json:
        return {"improvement": turn.improved_json}
    try:
        raw = generate_json(
            prompts.improve_prompt(question=turn.question, topic=turn.topic, mode=iv.mode, answer=turn.answer),
            system="You are a placement coach. Return only valid JSON.",
            temperature=0.5,
        )
        imp = normalize.normalize_improvement(raw)
    except LLMError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    turn.improved_json = imp
    db.commit()
    return {"improvement": imp}
