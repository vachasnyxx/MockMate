# MockMate — AI Interview Coach

MockMate is a full-stack AI mock-interview coaching web app built for college students in placement season. Upload your resume, take realistic AI interviews (text or voice), get every answer scored in real time, review a detailed report with improved model answers, and follow a personalised roadmap — all tied together by one **Interview Readiness Score**.

Built as a college PBL project with **React + Vite + Tailwind CSS** (frontend) and **FastAPI + SQLite + Google Gemini** (backend).

---

## ✨ Features (15)

| # | Feature | Where |
|---|---------|-------|
| 1 | **Resume Analyzer** — quality score, ATS check, missing skills, weak sections | `/resume` |
| 2 | **Resume-based AI interview** — questions generated from your real skills, projects, experience | `/interview` |
| 3 | **Live voice mock interview** — interviewer reads questions aloud; answer by mic or typing | `/interview/:id` |
| 4 | **AI performance evaluation** — relevance, technical accuracy, clarity, confidence + feedback after every answer | Interview room |
| 5 | **Dynamic follow-up questions** — the next question adapts to your previous answer | Interview room |
| 6 | **Answer Improvement Simulator** — side-by-side original vs. improved model answer with what changed | Report |
| 7 | **Skill claim verification** — checks whether your resume skills are backed by interview evidence | Report |
| 8 | **Project deep-dive interview** — architecture, trade-offs, challenges of your resume project | `/interview` (Project mode) |
| 9 | **Stress mode** — rapid-fire, auto-escalating difficulty, strict countdowns (45s → 32s → 22s), auto-submit | `/interview` (Stress mode) |
| 10 | **Interview Readiness Score** — 60% recent interview average + 40% resume quality | Dashboard / Progress |
| 11 | **Job Description Matcher** — matched/missing keywords, role fit, what to learn next | `/resume?tab=jd` |
| 12 | **Progress comparison** — score trend chart, last-vs-previous topic deltas, repeated mistakes | `/progress` |
| 13 | **Personalised improvement roadmap** — focus areas, 5-day task plan with checkboxes, practice questions | `/roadmap` |
| 14 | **Question Bank** — 57 curated HR, technical, coding/SQL, project and company-specific questions with answer frameworks | `/questions` |
| 15 | **Daily AI Challenge** — 5 personalised questions every day, playable as a mini interview | Dashboard |

**Interview modes:** HR · Technical · Managerial · Project Deep-Dive · Stress (6 Qs, timed) · Daily Challenge (5 Qs).

---

## 🧱 Tech Stack

**Frontend (`client/`)**
- React 18 + Vite 6
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router v6, Axios
- Chart.js + react-chartjs-2 (score trend)
- lucide-react (icons), react-hot-toast (notifications)
- Browser **Web Speech API** — SpeechRecognition for voice answers, SpeechSynthesis for reading questions aloud

**Backend (`server/`)**
- FastAPI + Uvicorn
- SQLAlchemy + SQLite (`server/mockmate.db`, created automatically)
- JWT auth (PyJWT) + PBKDF2 password hashing (stdlib hashlib)
- Google Gemini REST API (`httpx`) — default model `gemini-3.1-flash-lite` with automatic fallbacks
- PyMuPDF (PDF) + python-docx (DOCX) resume parsing
- Heuristic confidence signals (words, WPM, filler words, hedging) blended with LLM judgement — no heavy ML dependencies

---

## 📁 Project Structure

```
mockmate/
├── README.md
├── .gitignore
├── start-backend.bat        # one-click backend (Windows)
├── start-frontend.bat       # one-click frontend (Windows)
├── server/
│   ├── requirements.txt
│   ├── .env.example         # copy to .env and add your Gemini key
│   └── app/
│       ├── main.py          # FastAPI app, CORS, routers
│       ├── config.py        # env loading, limits
│       ├── db.py            # SQLAlchemy engine/session
│       ├── models.py        # User, Resume, JDMatch, Interview, Turn, Roadmap, DailyChallenge
│       ├── security.py      # hashing, JWT, current-user dependency
│       ├── llm.py           # Gemini REST client with retries + fallback models
│       ├── prompts.py       # all AI prompt builders
│       ├── normalize.py     # sanitises AI JSON into predictable shapes
│       ├── services.py      # readiness, weak topics, speech metrics, serializers
│       ├── seed_data.py     # 57-question static question bank
│       └── routers/
│           ├── auth.py      # register / login / me
│           ├── resume.py    # analyze / latest / jd-match
│           ├── interview.py # create / list / detail / next / answer / finish / improve
│           ├── insights.py  # dashboard / progress / roadmap / roadmap tasks
│           └── questions.py # question bank
└── client/
    ├── index.html
    ├── vite.config.js       # proxies /api → http://127.0.0.1:8000
    ├── package.json
    └── src/
        ├── main.jsx, App.jsx, index.css
        ├── lib/             # api, auth context, speech hooks, meta, format helpers
        ├── components/      # UI primitives, Layout, Logo
        └── pages/           # Landing, Auth, Dashboard, Resume, InterviewSetup,
                             # InterviewRoom, Report, Progress, Roadmap, QuestionBank
```

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.11+** (tested on 3.14)
- **Node.js 18+** (tested on 24)
- A free **Gemini API key** from <https://aistudio.google.com/apikey>
- Chrome or Edge recommended (for voice input/output)

### 1. Configure the backend

```powershell
cd server
Copy-Item .env.example .env
```

Open `server/.env` and paste your key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.1-flash-lite
JWT_SECRET=...   # already generated; change if you like
```

> Without a key, auth, the question bank and navigation still work — AI features return a clean `503` message telling you to add the key.

### 2. Install & run the backend

```powershell
cd server
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

- API root: <http://127.0.0.1:8000/api/health>
- Interactive docs (Swagger): <http://127.0.0.1:8000/docs>
- SQLite database `server/mockmate.db` is created automatically on first run.

Or simply double-click **`start-backend.bat`** in the project root (creates the venv and installs deps on first run).

### 3. Install & run the frontend

In a **second terminal**:

```powershell
cd client
npm install
npm run dev
```

Open <http://localhost:5173>. Or double-click **`start-frontend.bat`** in the project root.

### 4. Try it out
1. Sign up → you land on the **Dashboard**.
2. Go to **Resume Analyzer** (or the **JD Matcher** tab) and upload a text-based PDF/DOCX resume (≤ 5 MB).
3. Go to **Mock Interview**, pick a mode, difficulty and voice mode → take a 5-question interview.
4. Open the **Report**: scores, strengths, weak topics, skill verification, and **Improve my answer** on any question.
5. Take a second interview with the same topic to unlock **Progress → last vs previous** comparison.
6. Visit **Roadmap**, tick tasks off, and check **Daily Challenge** on the dashboard.

---

## 🔌 API Overview

All endpoints are prefixed with `/api`. Everything except `/auth/register`, `/auth/login` and `/health` requires `Authorization: Bearer <token>`.

| Method & path | Purpose |
|---|---|
| `POST /auth/register` · `POST /auth/login` | Create account / sign in → `{token, user}` |
| `GET /auth/me` | Current user + `has_resume` |
| `POST /resume/analyze` | Multipart PDF/DOCX → resume analysis JSON |
| `GET /resume/latest` | Latest analyzed resume (`{analysis: null}` if none) |
| `POST /resume/jd-match` | `{job_description, role}` → keyword match analysis |
| `POST /interviews` | `{mode, difficulty, source, topic, use_voice}` → interview summary |
| `GET /interviews` | List your interviews |
| `GET /interviews/{id}` | Detail with turns + final report |
| `GET /interviews/{id}/next` | Next question (or `{done: true}`) |
| `POST /interviews/{id}/answer` | `{answer, duration_sec, is_voice}` → evaluation + `has_next` |
| `POST /interviews/{id}/finish` | Generate final report + readiness snapshot |
| `POST /interviews/{id}/turns/{tid}/improve` | Improved model answer for one turn |
| `GET /dashboard` | Readiness, stats, resume snapshot, daily challenge, recent interviews |
| `GET /progress` | Trend history, last-vs-previous comparison, recurring weak topics |
| `GET /roadmap?refresh=true` | Fetch or regenerate personalised roadmap |
| `PATCH /roadmap/tasks` | `{task_id, done}` tick off a daily task |
| `GET /questions` | Full question bank with categories/companies/difficulties |

---

## 🧠 How Scoring Works

- **Per-answer evaluation**: Relevance (30%), Technical accuracy (40%), Clarity (20%), Confidence (10%). Overall is always recomputed server-side so scores stay consistent.
- **Confidence** = 55% LLM judgement + 45% heuristic speech analysis (answer length, words per minute when voice is used, filler words like "um/uh", hedging phrases like "I think maybe"). Short or empty answers are scored low.
- **Interview score** = average overall across answered questions.
- **Readiness score** = 60% average of your last 5 interview scores + 40% resume quality score (or whichever exists; `null` until one exists).
  - ≥ 85 **Interview Ready** · ≥ 70 **Strong** · ≥ 50 **Getting There** · below 50 **Needs Practice**
- **Weak topics**: topics where your average score is below 60, aggregated across interviews.

---

## 🛠 Troubleshooting

| Issue | Fix |
|---|---|
| AI features return `503: AI is not configured yet` | Add `GEMINI_API_KEY` to `server/.env` and restart the backend |
| `429` / rate-limit errors from Gemini | Wait a few seconds and retry; the backend automatically retries and falls back to lighter Gemini models |
| Resume upload says no text could be extracted | The PDF is scanned/image-only — export a text-based PDF from Word/Google Docs (or upload DOCX) |
| Mic button disabled or does nothing | Web Speech API works best in Chrome/Edge over `localhost` or HTTPS; typing always works as a fallback |
| Frontend shows network errors | Make sure the backend is running on port 8000 (the Vite dev server proxies `/api` there) |
| Want a clean slate | Stop the backend, delete `server/mockmate.db`, restart |

---

## 🗺 Ideas for Later / Deployment

- Deploy the backend on Render/Railway (set `GEMINI_API_KEY`, `JWT_SECRET`, optional `CLIENT_ORIGINS`, `DATABASE_URL`) and the frontend on Vercel/Netlify (`VITE_API_URL` pointing at the deployed API).
- Add password reset, OAuth sign-in, scheduled reminders for the daily challenge, and resume PDF export.
- Extend the question bank with community-contributed questions and company-specific sets.

---

Built as a **college PBL project** · MockMate — AI Interview Coach
