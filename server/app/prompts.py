MODE_LABELS = {
    "hr": "HR Interview",
    "technical": "Technical Interview",
    "managerial": "Managerial Interview",
    "project": "Project Deep-Dive",
    "stress": "Stress Mode",
    "challenge": "Daily Challenge",
}

MODE_INSTRUCTIONS = {
    "hr": (
        "You are a friendly but thorough HR interviewer for entry-level software roles. Ask behavioural, "
        "communication, motivation, career-goal and situational questions suitable for a college student. "
        "If the previous answer was vague, ask a targeted STAR-style follow-up. Keep questions conversational."
    ),
    "technical": (
        "You are a senior technical interviewer for entry-level software roles. Ask technical questions on the "
        "candidate's resume skills, projects or the chosen topic. Start at the requested difficulty and go deeper "
        "when the candidate answers well. If the previous answer was incomplete, wrong or vague, probe that gap "
        "with a focused follow-up before moving on."
    ),
    "managerial": (
        "You are a hiring manager. Ask about ownership, teamwork, conflict, prioritisation, deadlines, leadership "
        "and decision-making scenarios. Follow up on specifics of the candidate's previous answer."
    ),
    "project": (
        "You are a technical interviewer doing a PROJECT DEEP-DIVE on one project from the candidate's resume. "
        "Progress in depth: motivation to build it -> architecture -> technologies chosen and why -> challenges "
        "faced -> database/API design -> scalability, security and improvements -> trade-offs. Escalate difficulty "
        "as the candidate answers well. Always base questions on the actual project details provided."
    ),
    "stress": (
        "You are a strict rapid-fire pressure interviewer. Keep every question short and sharp. Difficulty must "
        "escalate every round (Easy -> Medium -> Hard). Occasionally challenge the candidate's previous answer "
        "directly ('Why should I believe that?', 'Give me one concrete example') but never be abusive or personal. "
        "Answers have a strict time limit, so prefer crisp questions."
    ),
}

DIFFICULTY_GUIDE = {
    "Easy": "fresher-level, foundational concepts, friendly phrasing",
    "Medium": "applied understanding, comparisons, 'how' and 'why' questions, practical scenarios",
    "Hard": "deep internals, trade-offs, design/scale questions, multi-step reasoning",
}


def resume_prompt(resume_text: str) -> str:
    return f"""Analyze the resume below like an expert technical recruiter and ATS system. Return ONLY JSON with this exact shape:
{{
  "name": "...",
  "summary": "one-line professional summary of the candidate",
  "skills": ["..."],
  "projects": [{{"title": "...", "description": "1-2 sentences", "technologies": ["..."]}}],
  "education": [{{"degree": "...", "institution": "...", "year": "..."}}],
  "experience": [{{"role": "...", "company": "...", "duration": "...", "highlights": ["..."]}}],
  "quality_score": 0,
  "ats_score": 0,
  "ats_issues": ["specific ATS problems, max 5"],
  "strengths": ["max 5 concise strengths"],
  "weak_sections": [{{"section": "e.g. Projects", "issue": "...", "suggestion": "..."}}],
  "missing_skills": ["relevant skills missing for the target roles, max 8"],
  "recommended_roles": ["3-4 suitable entry-level roles"]
}}
Scoring guide (0-100): quality_score = structure, clarity, impact, measurable results and relevance to target roles; ats_score = parseability, standard section names, keyword density, quantified achievements and formatting friendliness. Be specific, honest and useful. Extract ONLY what is present in the resume; never invent details.

RESUME:
\"\"\"
{resume_text}
\"\"\""""


def jd_match_prompt(profile_text: str, job_description: str, role: str = "") -> str:
    return f"""Compare the candidate's resume profile with the job description below and return ONLY JSON:
{{
  "match_score": 0,
  "role": "best-fit role title from the job description",
  "matched_keywords": ["important skills/keywords present in both resume and JD, max 15"],
  "missing_keywords": ["important skills/keywords required in JD but missing from the resume, max 15"],
  "suitability": "2-3 sentence honest verdict on fit for this role",
  "strengths_for_role": ["3-4 specific strengths for this role"],
  "learning_topics": ["5-6 concrete topics to learn to close the gaps"]
}}
match_score (0-100) should weigh skill overlap, relevant projects/experience and keyword coverage honestly. If the candidate is a fresher, judge against entry-level expectations.
{f"Target role hint: {role}" if role else ""}

JOB DESCRIPTION:
\"\"\"
{job_description[:6000]}
\"\"\"

CANDIDATE PROFILE:
{profile_text}"""


def next_question_prompt(
    *,
    mode: str,
    difficulty: str,
    number: int,
    total: int,
    profile_text: str,
    topic: str,
    history: str,
    asked_topics: list[str],
) -> str:
    instruction = MODE_INSTRUCTIONS.get(mode, MODE_INSTRUCTIONS["technical"])
    asked = ", ".join(asked_topics[-10:]) if asked_topics else "none"
    topic_line = f"Chosen topic: {topic}. Ask questions on this topic." if topic else ""
    return f"""Generate the NEXT interview question.

Interviewer style: {instruction}
Difficulty: {difficulty} ({DIFFICULTY_GUIDE.get(difficulty, "fresher-level")}).
Question number: {number} of {total}. {topic_line}
Already-covered topics (avoid repeating the same question): {asked}

Rules:
- Ask exactly ONE question, concise and natural.
- Use the candidate profile when relevant (resume-based modes MUST reference the candidate's real skills/projects).
- Adapt to the previous answers: if the last answer was shallow, missing or incorrect, ask a follow-up that probes that exact gap; if it was strong, move to a new relevant topic or increase depth.
- For "project" mode stay on ONE resume project and go deeper each round.
- Never repeat a question already asked. Never include the answer, hints, numbering or extra commentary.
- "topic" is a short label like "Python", "SQL Joins", "Project: Smart Attendance", "Teamwork", "DB Design".
- "skill" must be one of the candidate's resume skills being tested, or null.
- "kind" is one of: warmup, core, followup, project, pressure, behavioral.

Candidate resume profile:
{profile_text or "(no resume available — ask general questions)"}

Conversation so far (with per-answer scores and gaps):
{history or "(none — this is the opening question)"}

Return ONLY JSON: {{"question": "...", "topic": "...", "skill": null, "kind": "core", "difficulty": "{difficulty}"}}"""


def evaluate_prompt(
    *,
    question: str,
    topic: str,
    mode: str,
    difficulty: str,
    skill: str,
    answer: str,
    metrics: dict,
) -> str:
    mode_note = {
        "hr": "HR mode: judge substance, structure, self-awareness and use of concrete examples.",
        "managerial": "Managerial mode: judge ownership, judgement, structure and use of concrete examples.",
        "stress": "Stress mode: the candidate had limited time; still judge quality honestly, but do not penalise minor brevity harshly.",
        "project": "Project mode: judge depth of real understanding of the candidate's own project (architecture, trade-offs, decisions).",
    }.get(mode, "Technical mode: prioritise correctness and depth.")
    skill_line = f"Skill being tested (claimed on resume): {skill}" if skill else ""
    return f"""You are an expert interview evaluator. Score the candidate's answer to ONE interview question.

Mode: {MODE_LABELS.get(mode, mode)} | Difficulty: {difficulty} | Topic: {topic}
{skill_line}
{mode_note}

Question: {question}

Candidate's answer:
\"\"\"
{answer}
\"\"\"

Speech metrics from the session (only meaningful if spoken): {metrics.get("words", 0)} words, {metrics.get("wpm", 0)} wpm, {metrics.get("fillers", 0)} filler words, {metrics.get("hedges", 0)} hedging phrases.

Score each 0-100 (be honest and discriminating — do not inflate):
- relevance: how directly the answer addresses the question.
- technical_accuracy: correctness, depth and completeness. For HR/managerial modes judge the quality and substance of the example/content.
- clarity: structure, flow, conciseness and readability.
- confidence: assertiveness, ownership and decisiveness; too much hedging/low detail lowers it.
An empty, off-topic or nonsensical answer should score very low.

Return ONLY JSON:
{{"relevance": 0, "technical_accuracy": 0, "clarity": 0, "confidence": 0, "feedback": "2-3 sentences addressed directly to 'you', specific to this answer", "strengths": ["1-3 specific things done well"], "improvements": ["1-3 specific actionable improvements"], "missing_points": ["key points a strong answer should include but the candidate missed, max 4"]}}"""


def report_prompt(
    *,
    mode: str,
    difficulty: str,
    profile_text: str,
    transcript: str,
    claimed_skills: list[str],
) -> str:
    skills_line = ", ".join(claimed_skills[:15]) if claimed_skills else "(none)"
    return f"""You are a senior interview coach. Write the final evaluation report for this mock interview.

Mode: {MODE_LABELS.get(mode, mode)} | Difficulty: {difficulty}
Candidate resume profile (for context):
{profile_text or "(none)"}
Skills the candidate claims on their resume: {skills_line}

Interview transcript (question, answer and per-question scores/feedback):
{transcript}

Return ONLY JSON:
{{
  "summary": "2-3 sentence overall assessment of the candidate's performance",
  "overall_comment": "1-2 sentences of direct coaching advice",
  "strengths": ["3-5 specific strengths shown in this interview"],
  "weaknesses": ["3-5 specific weaknesses shown in this interview"],
  "weak_topics": ["topic labels needing practice, max 6"],
  "recommended_next": ["3-5 concrete next actions"],
  "repeated_mistakes": ["mistakes made more than once or recurring patterns, max 4"],
  "skill_verification": [{{"skill": "...", "status": "verified", "evidence": "short evidence from the answers"}}]
}}

Rules:
- Be specific and reference the candidate's actual answers; never generic.
- weak_topics should reuse the topic labels from the transcript.
- skill_verification: assess ONLY the claimed resume skills listed above. status is "verified" if related questions were answered well (roughly >=70), "needs_improvement" if tested but answered weakly, or "not_assessed" if never tested in this interview. This only reflects proficiency demonstrated today — never accuse or label the candidate as fake or dishonest. If no claimed skills were provided, return []."""


def improve_prompt(*, question: str, topic: str, mode: str, answer: str) -> str:
    return f"""You are a placement coach. Rewrite the candidate's interview answer into a strong model answer.

Mode: {MODE_LABELS.get(mode, mode)} | Topic: {topic}
Question: {question}

Original answer:
\"\"\"
{answer}
\"\"\"

Return ONLY JSON:
{{
  "improved_answer": "a strong, natural first-person model answer (120-200 words). Structure: direct answer -> 2-3 key points -> one concrete example -> short takeaway. Sound like an intelligent candidate, not an essay. Keep truthful to the original content; do not invent fake experience — where specifics are needed, use bracketed placeholders like [project name].",
  "what_changed": ["3-5 short bullets on what was missing or weak in the original and how the improved answer fixes it"],
  "tips": ["1-3 quick delivery tips for next time"]
}}"""


def roadmap_prompt(
    *,
    profile_text: str,
    missing_skills: list[str],
    weak_topics: list[str],
    avg_scores: dict,
    recent_feedback: list[str],
    target_role: str,
) -> str:
    feedback_text = "\n".join(f"- {f}" for f in recent_feedback[:6]) or "(none yet)"
    return f"""You are a career coach for a college student preparing for software-engineering placements. Build a personalized improvement roadmap.

Target role: {target_role or "Software Engineer (entry level)"}
Resume profile:
{profile_text or "(no resume uploaded yet)"}
Missing skills from resume analysis: {", ".join(missing_skills[:12]) or "(none)"}
Weak topics from mock interviews: {", ".join(weak_topics[:12]) or "(none yet)"}
Average scores so far: {avg_scores or "(no interviews yet)"}
Recent coach feedback:
{feedback_text}

Return ONLY JSON:
{{
  "focus_areas": [{{"area": "...", "priority": "high", "current_level": "beginner", "why": "1 sentence tied to the evidence above", "actions": ["2-3 concrete actions"]}}],
  "recommended_questions": [{{"question": "...", "topic": "...", "difficulty": "Easy|Medium|Hard"}}],
  "daily_plan": [{{"day": "Day 1", "focus": "short theme", "tasks": [{{"title": "specific 15-30 minute task", "minutes": 20}}, {{"title": "...", "minutes": 20}}]}}],
  "motivation": "one short encouraging sentence"
}}
Rules: 3-5 focus areas ordered by weakest evidence first; priority is high/medium/low; current_level is beginner/developing/intermediate/advanced. 6-8 recommended practice questions that target the weak areas. A 5-day plan (Day 1 to Day 5), 2 tasks per day, each 15-30 minutes and specific enough to act on today. If there is no resume or interview data yet, create a strong general foundation plan for a software-engineering fresher. Keep everything concrete and realistic for a busy student."""


def challenge_prompt(*, profile_text: str, weak_topics: list[str]) -> str:
    return f"""Create today's "AI Challenge" — 5 interview questions for a college student preparing for software placements.

Resume profile:
{profile_text or "(no resume uploaded yet)"}
Weak topics to target: {", ".join(weak_topics[:8]) or "(none recorded yet)"}

Return ONLY JSON:
{{"questions": [{{"question": "...", "topic": "...", "difficulty": "Easy|Medium|Hard"}}]}}
Rules: exactly 5 questions. Mix difficulty (2 Easy, 2 Medium, 1 Hard). Personalise using the resume or weak topics when available; otherwise pick core CS/software topics. Questions must be answerable in 1-3 minutes spoken. No duplicates."""
