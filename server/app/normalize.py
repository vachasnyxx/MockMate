"""Sanitise / coerce AI JSON responses into predictable shapes the API and UI rely on."""

from .llm import LLMError


def _clamp(v, lo=0, hi=100):
    return max(lo, min(hi, v))


def _int(v, default=0, lo=0, hi=100):
    try:
        n = int(round(float(v)))
    except (TypeError, ValueError):
        n = default
    return _clamp(n, lo, hi)


def _str(v, limit=600):
    if v is None:
        return ""
    if isinstance(v, (list, tuple, dict)):
        v = ", ".join(str(x) for x in v) if not isinstance(v, dict) else ""
    return str(v).strip()[:limit]


def _str_list(v, limit=8, item_len=240):
    if isinstance(v, str):
        v = [v]
    if not isinstance(v, (list, tuple)):
        return []
    out = []
    for item in v:
        s = _str(item, item_len)
        if s and s not in out:
            out.append(s)
        if len(out) >= limit:
            break
    return out


def _dicts(v, limit=8):
    if not isinstance(v, (list, tuple)):
        return []
    return [x for x in v if isinstance(x, dict)][:limit]


def normalize_resume(data: dict) -> dict:
    if not isinstance(data, dict):
        raise LLMError("The AI returned an unreadable resume analysis. Please try again.")
    projects = []
    for p in _dicts(data.get("projects"), 8):
        title = _str(p.get("title"), 120)
        desc = _str(p.get("description"), 400)
        if title or desc:
            projects.append(
                {"title": title or "Project", "description": desc, "technologies": _str_list(p.get("technologies"), 10, 40)}
            )
    education = []
    for e in _dicts(data.get("education"), 4):
        degree = _str(e.get("degree"), 140)
        inst = _str(e.get("institution"), 140)
        if degree or inst:
            education.append({"degree": degree, "institution": inst, "year": _str(e.get("year"), 40)})
    experience = []
    for e in _dicts(data.get("experience"), 4):
        role = _str(e.get("role"), 120)
        company = _str(e.get("company"), 120)
        if role or company:
            experience.append(
                {
                    "role": role,
                    "company": company,
                    "duration": _str(e.get("duration"), 60),
                    "highlights": _str_list(e.get("highlights"), 4, 200),
                }
            )
    weak_sections = []
    for w in _dicts(data.get("weak_sections"), 6):
        section = _str(w.get("section"), 80)
        issue = _str(w.get("issue"), 240)
        if section or issue:
            weak_sections.append(
                {"section": section or "Resume", "issue": issue, "suggestion": _str(w.get("suggestion"), 280)}
            )
    return {
        "name": _str(data.get("name"), 100),
        "summary": _str(data.get("summary"), 400),
        "skills": _str_list(data.get("skills"), 25, 60),
        "projects": projects,
        "education": education,
        "experience": experience,
        "quality_score": _int(data.get("quality_score"), 50),
        "ats_score": _int(data.get("ats_score"), 50),
        "ats_issues": _str_list(data.get("ats_issues"), 6, 220),
        "strengths": _str_list(data.get("strengths"), 6, 220),
        "weak_sections": weak_sections,
        "missing_skills": _str_list(data.get("missing_skills"), 10, 60),
        "recommended_roles": _str_list(data.get("recommended_roles"), 5, 80),
    }


def normalize_jd(data: dict, role: str = "") -> dict:
    if not isinstance(data, dict):
        raise LLMError("The AI returned an unreadable match result. Please try again.")
    return {
        "match_score": _int(data.get("match_score"), 50),
        "role": _str(data.get("role"), 160) or role or "Target role",
        "matched_keywords": _str_list(data.get("matched_keywords"), 15, 60),
        "missing_keywords": _str_list(data.get("missing_keywords"), 15, 60),
        "suitability": _str(data.get("suitability"), 500),
        "strengths_for_role": _str_list(data.get("strengths_for_role"), 5, 220),
        "learning_topics": _str_list(data.get("learning_topics"), 8, 90),
    }


VALID_DIFFICULTY = ("Easy", "Medium", "Hard")


def normalize_question(data: dict, default_topic: str = "General", default_difficulty: str = "Medium") -> dict | None:
    if not isinstance(data, dict):
        return None
    question = _str(data.get("question"), 700)
    if not question:
        return None
    diff = _str(data.get("difficulty"), 20).capitalize()
    return {
        "question": question,
        "topic": _str(data.get("topic"), 80) or default_topic,
        "skill": _str(data.get("skill"), 80) or None,
        "kind": _str(data.get("kind"), 30) or "core",
        "difficulty": diff if diff in VALID_DIFFICULTY else default_difficulty,
    }


def normalize_evaluation(data: dict, metrics: dict) -> dict:
    data = data if isinstance(data, dict) else {}
    rel = _int(data.get("relevance"), 55)
    acc = _int(data.get("technical_accuracy"), 55)
    cla = _int(data.get("clarity"), 55)
    llm_conf = _int(data.get("confidence"), 65)
    heuristic = metrics.get("heuristic_confidence", 60)
    conf = round(0.55 * llm_conf + 0.45 * heuristic)
    overall = round(0.30 * rel + 0.40 * acc + 0.20 * cla + 0.10 * conf)
    return {
        "relevance": rel,
        "technical_accuracy": acc,
        "clarity": cla,
        "confidence": conf,
        "overall": overall,
        "feedback": _str(data.get("feedback"), 700) or "No detailed feedback was returned for this answer.",
        "strengths": _str_list(data.get("strengths"), 3, 200),
        "improvements": _str_list(data.get("improvements"), 3, 200),
        "missing_points": _str_list(data.get("missing_points"), 4, 200),
        "metrics": metrics,
    }


def empty_evaluation(metrics: dict) -> dict:
    return {
        "relevance": 0,
        "technical_accuracy": 0,
        "clarity": 0,
        "confidence": 0,
        "overall": 0,
        "feedback": "No answer was recorded for this question.",
        "strengths": [],
        "improvements": ["Attempt every question — even a short, structured answer earns partial credit."],
        "missing_points": ["No answer was submitted"],
        "metrics": metrics,
    }


def normalize_report(data: dict) -> dict:
    data = data if isinstance(data, dict) else {}
    verification = []
    for v in _dicts(data.get("skill_verification"), 15):
        skill = _str(v.get("skill"), 80)
        if not skill:
            continue
        status = _str(v.get("status"), 30).lower().replace(" ", "_")
        if status not in ("verified", "needs_improvement", "not_assessed"):
            status = "not_assessed"
        verification.append({"skill": skill, "status": status, "evidence": _str(v.get("evidence"), 260)})
    return {
        "summary": _str(data.get("summary"), 700),
        "overall_comment": _str(data.get("overall_comment"), 500),
        "strengths": _str_list(data.get("strengths"), 5, 240),
        "weaknesses": _str_list(data.get("weaknesses"), 5, 240),
        "weak_topics": _str_list(data.get("weak_topics"), 6, 60),
        "recommended_next": _str_list(data.get("recommended_next"), 5, 240),
        "repeated_mistakes": _str_list(data.get("repeated_mistakes"), 4, 240),
        "skill_verification": verification,
    }


def normalize_improvement(data: dict) -> dict:
    if not isinstance(data, dict):
        raise LLMError("The AI returned an unreadable improvement. Please try again.")
    improved = _str(data.get("improved_answer"), 3000)
    if not improved:
        raise LLMError("The AI returned an empty improvement. Please try again.")
    return {
        "improved_answer": improved,
        "what_changed": _str_list(data.get("what_changed"), 5, 240),
        "tips": _str_list(data.get("tips"), 3, 240),
    }


def normalize_roadmap(data: dict) -> dict:
    if not isinstance(data, dict):
        raise LLMError("The AI returned an unreadable roadmap. Please try again.")
    focus = []
    for f in _dicts(data.get("focus_areas"), 6):
        area = _str(f.get("area"), 100)
        if not area:
            continue
        priority = _str(f.get("priority"), 20).lower()
        if priority not in ("high", "medium", "low"):
            priority = "medium"
        focus.append(
            {
                "area": area,
                "priority": priority,
                "current_level": _str(f.get("current_level"), 30).lower() or "beginner",
                "why": _str(f.get("why"), 300),
                "actions": _str_list(f.get("actions"), 4, 220),
            }
        )
    questions = []
    for q in _dicts(data.get("recommended_questions"), 10):
        question = _str(q.get("question"), 500)
        if question:
            diff = _str(q.get("difficulty"), 20).capitalize()
            questions.append(
                {
                    "question": question,
                    "topic": _str(q.get("topic"), 80) or "General",
                    "difficulty": diff if diff in VALID_DIFFICULTY else "Medium",
                }
            )
    plan = []
    for d in _dicts(data.get("daily_plan"), 7):
        tasks = []
        for t in _dicts(d.get("tasks"), 4):
            title = _str(t.get("title"), 220)
            if title:
                tasks.append({"title": title, "minutes": _int(t.get("minutes"), 20, 5, 90)})
        if tasks:
            plan.append(
                {
                    "day": _str(d.get("day"), 30) or f"Day {len(plan) + 1}",
                    "focus": _str(d.get("focus"), 140),
                    "tasks": tasks,
                }
            )
    if not focus and not questions and not plan:
        raise LLMError("The AI returned an empty roadmap. Please try again.")
    return {
        "focus_areas": focus,
        "recommended_questions": questions,
        "daily_plan": plan,
        "motivation": _str(data.get("motivation"), 300),
    }


def normalize_challenge(data: dict, fallback_difficulty: str = "Medium") -> list[dict]:
    questions = []
    for q in _dicts((data or {}).get("questions"), 5):
        question = _str(q.get("question"), 500)
        if not question:
            continue
        diff = _str(q.get("difficulty"), 20).capitalize()
        questions.append(
            {
                "question": question,
                "topic": _str(q.get("topic"), 80) or "General",
                "difficulty": diff if diff in VALID_DIFFICULTY else fallback_difficulty,
            }
        )
    if not questions:
        raise LLMError("The AI could not generate today's challenge. Please try again.")
    return questions
