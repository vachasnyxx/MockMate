# MockMate

MockMate is a mock interview practice app for students preparing for campus placements. You upload a resume, practise interviews generated from it (by typing or speaking), get every answer scored with feedback, and follow a short personalised improvement plan.

I built this as a college PBL project. The frontend is React + Vite + Tailwind CSS and the backend is FastAPI + SQLite + the Google Gemini API.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/landing.png" alt="Landing page" /></td>
    <td width="50%"><img src="docs/screenshots/dashboard.png" alt="Dashboard" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/resume-analyzer.png" alt="Resume Analyzer" /></td>
    <td><img src="docs/screenshots/interview-setup.png" alt="New mock interview" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/interview-room.png" alt="Interview room" /></td>
    <td><img src="docs/screenshots/report.png" alt="Interview report" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/progress.png" alt="Progress and comparison" /></td>
    <td><img src="docs/screenshots/roadmap.png" alt="Personalised roadmap" /></td>
  </tr>
</table>

The screenshots use a sample account with a few completed practice interviews.

## Features

1. **Resume Analyzer** (`/resume`): upload a PDF or DOCX resume (up to 5 MB) and get a quality score, ATS score, extracted skills, recommended roles and section-wise feedback.
2. **Job Description Matcher** (`/resume?tab=jd`): paste a job description to get a match score, matched and missing keywords, a suitability summary and topics to learn next.
3. **Question Bank** (`/questions`): 57 curated HR, technical, coding/SQL, project and company-specific questions with answer frameworks. Search and filter by category, difficulty or company.
4. **Resume-based interview** (`/interview`, source: Resume): questions are generated from the skills, projects and experience found in your resume.
5. **Live voice mock interview** (`/interview/:id`): the interviewer can read questions aloud using speech synthesis, and you can answer with the microphone using speech recognition. Typing is always available as a fallback.
6. **Dynamic follow-up questions**: the next question is chosen from your previous answer and score. Weak or shallow answers get probed further on the same topic instead of moving on.
7. **Project deep-dive interview** (`/interview`, Project mode): focuses on the projects listed on your resume, covering architecture, decisions, trade-offs and challenges.
8. **Stress mode** (`/interview`, Stress mode): 6 rapid-fire questions with shrinking countdowns (45s, 32s, 22s) and auto-submit when the timer ends. Difficulty escalates as you go.
9. **Daily AI Challenge** (Dashboard): 5 personalised questions generated once per day, playable as a mini interview.
10. **AI performance evaluation**: every answer is scored on relevance, technical accuracy, clarity and confidence, with short written feedback.
11. **Answer Improvement Simulator** (Report): "Improve my answer" turns one of your own answers into a stronger model answer and explains what changed, with quick tips.
12. **Skill claim verification** (Report): checks whether the skills listed on your resume were actually backed up by your interview answers.
13. **Interview Readiness Score** (Dashboard / Progress): one number combining your recent interview scores and resume quality, shown with a level such as Needs Practice, Getting There, Strong or Interview Ready.
14. **Progress comparison** (`/progress`): score trend chart, last attempt vs previous attempt per topic, recurring weak topics and repeated mistakes.
15. **Personalised improvement roadmap** (`/roadmap`): focus areas, a 5-day task plan with tickable tasks and practice questions, generated from your latest interview data and regenerated on demand.

**Interview modes:** HR, Technical, Managerial, Project, Stress (6 questions, timed) and Daily Challenge (5 questions). Difficulty can be Easy, Medium or Hard. Sources are General, Resume, or a specific topic that you pick or type.

## Tech stack

**Frontend (`client/`)**

- React 18 and Vite 6
- Tailwind CSS v4 with the `@tailwindcss/vite` plugin
- React Router v6 for routing and protected/guest routes
- Axios with an interceptor that attaches the JWT
- Chart.js and react-chartjs-2 for the score trend chart
- lucide-react for icons, react-hot-toast for notifications
- Browser Web Speech API (`SpeechRecognition` for voice answers, `speechSynthesis` for reading questions aloud)
- Inter Tight and IBM Plex Mono via Google Fonts

**Backend (`server/`)**

- Python 3.11+ (tested on 3.14), FastAPI and Uvicorn
- SQLAlchemy 2 with SQLite (`server/mockmate.db`, created automatically)
- JWT authentication with PyJWT (HS256, 7-day expiry) and PBKDF2-HMAC-SHA256 password hashing through `hashlib`
- `httpx` for direct calls to the Gemini REST API, with retries and model fallbacks
- PyMuPDF for PDF text extraction and python-docx for DOCX
- python-multipart for uploads and python-dotenv for loading `.env`
- Google Gemini API, default model `gemini-3.1-flash-lite`

**Database tables:** `users`, `resumes`, `jd_matches`, `interviews`, `turns`, `roadmaps`, `daily_challenges`.

## Project structure

```
mockmate/
├── docs/screenshots/            # README screenshots
├── start-backend.bat            # one-click backend for Windows
├── start-frontend.bat           # one-click frontend for Windows
├── server/
│   ├── requirements.txt
│   ├── .env.example             # copy to .env and add your Gemini key
│   └── app/
│       ├── main.py              # FastAPI app, CORS, router registration
│       ├── config.py            # env loading, limits, origins
│       ├── db.py                # SQLAlchemy engine and session
│       ├── models.py            # ORM models
│       ├── security.py          # password hashing, JWT, current-user dependency
│       ├── llm.py               # Gemini REST client with retries and fallbacks
│       ├── prompts.py           # prompt builders for each AI task
│       ├── normalize.py         # cleans AI JSON into predictable shapes
│       ├── services.py          # readiness score, weak topics, speech metrics, serializers
│       ├── seed_data.py         # 57-question question bank
│       └── routers/
│           ├── auth.py          # register, login, me
│           ├── resume.py        # analyze, latest, jd-match
│           ├── interview.py     # create, list, detail, next, answer, finish, improve
│           ├── insights.py      # dashboard, progress, roadmap, roadmap tasks
│           └── questions.py     # question bank
└── client/
    ├── index.html
    ├── vite.config.js           # dev server on 5173, proxies /api to 127.0.0.1:8000
    ├── package.json
    └── src/
        ├── main.jsx, App.jsx, index.css
        ├── lib/                 # api, auth context, speech hooks, format and meta helpers
        ├── components/          # UI primitives, Layout, Logo, RingField
        └── pages/               # Landing, Auth, Dashboard, Resume, InterviewSetup,
                                 # InterviewRoom, Report, Progress, Roadmap, QuestionBank
```

## Getting started

### Requirements

- Python 3.11 or newer
- Node.js 18 or newer
- A Gemini API key (the free tier is enough): <https://aistudio.google.com/apikey>
- Chrome or Edge recommended for voice input and output

### 1. Configure the backend

```powershell
cd server
Copy-Item .env.example .env
```

Open `server/.env` and set your key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.1-flash-lite
JWT_SECRET=pick-any-long-random-string
```

| Variable | Required | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Yes, for AI features | Without it, login and the question bank still work; AI endpoints return a 503 message asking for the key. |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.1-flash-lite`. Several fallback models are tried automatically if the primary model is rate-limited or unavailable. |
| `JWT_SECRET` | Recommended | Used to sign login tokens. Change it for any shared or deployed instance. |
| `DATABASE_URL` | No | Defaults to `sqlite:///server/mockmate.db`. |
| `CLIENT_ORIGINS` | No | Comma-separated allowed frontend origins. Defaults to `http://localhost:5173,http://127.0.0.1:5173`. |

### 2. Run the backend

```powershell
cd server
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

- Health check: <http://127.0.0.1:8000/api/health>
- Swagger docs: <http://127.0.0.1:8000/docs>
- The SQLite database file is created automatically on first start.

You can also double-click `start-backend.bat` in the project root. It creates the virtual environment and installs dependencies the first time. If the key was added to `.env` while the server was already running, restart it because `--reload` does not watch `.env`.

### 3. Run the frontend

In a second terminal:

```powershell
cd client
npm install
npm run dev
```

Open <http://localhost:5173>. Or double-click `start-frontend.bat`. Vite proxies `/api` requests to `http://127.0.0.1:8000`, so both servers need to be running.

### 4. Try the flow

1. Sign up and land on the Dashboard.
2. Open Resume Analyzer and upload a text-based PDF or DOCX resume. Then try the JD Matcher tab.
3. Open Mock Interview, choose a mode, difficulty and source, and take a 5-question interview. Voice mode can be turned on or off.
4. Open the report to see per-answer scores, strengths, weak topics, skill verification and "Improve my answer".
5. Take a second interview on the same topic to unlock the last-vs-previous comparison on Progress.
6. Check the Roadmap, tick off tasks, and try the Daily Challenge from the Dashboard.

## API overview

All routes are prefixed with `/api`. Except for register, login and health, every request needs `Authorization: Bearer <token>`.

| Method and path | What it does |
|---|---|
| `POST /auth/register` | Create an account, returns `{token, user}` |
| `POST /auth/login` | Sign in, returns `{token, user}` |
| `GET /auth/me` | Current user details and whether a resume exists |
| `POST /resume/analyze` | Multipart PDF/DOCX upload, returns resume analysis |
| `GET /resume/latest` | Latest analyzed resume (`analysis: null` if none) |
| `POST /resume/jd-match` | `{job_description, role}`, returns keyword match analysis |
| `GET /interviews` | List the user's interviews (optional `status` filter) |
| `POST /interviews` | `{mode, difficulty, source, topic, use_voice}`, creates an interview |
| `GET /interviews/{id}` | Interview details with turns and report |
| `GET /interviews/{id}/next` | Next question, or `{done: true}` when finished |
| `POST /interviews/{id}/answer` | `{answer, duration_sec, is_voice}`, returns evaluation and `has_next` |
| `POST /interviews/{id}/finish` | Generates the final report and readiness snapshot |
| `POST /interviews/{id}/turns/{tid}/improve` | Improved model answer for one answered question (cached after first call) |
| `GET /dashboard` | Readiness, stats, resume snapshot, daily challenge and recent interviews |
| `GET /progress` | Score history, last-vs-previous comparison, recurring weak topics |
| `GET /roadmap` | Personalised roadmap (`?refresh=true` to regenerate) |
| `PATCH /roadmap/tasks` | `{task_id, done}` to tick or untick a daily task |
| `GET /questions` | Question bank with category, difficulty and company filters |

## How scoring works

- **Per-answer evaluation:** Relevance 30%, Technical accuracy 40%, Clarity 20%, Confidence 10%. The overall score is always recalculated on the server from the four sub-scores so it stays consistent.
- **Confidence:** 55% model judgement and 45% simple speaking metrics (answer length, words per minute when voice is used, filler words like "um/uh", and hedging phrases like "I think maybe"). Empty or very short answers are scored low.
- **Interview score:** average overall score across the answered questions.
- **Interview Readiness Score:** 60% average of the last 5 interview scores + 40% resume quality score (using whichever parts exist; it stays `null` until at least one exists).
  - 85 and above: Interview Ready
  - 70 to 84: Strong
  - 50 to 69: Getting There
  - Below 50: Needs Practice
- **Weak topics:** topics where the average score is below 60, collected across interviews.
- **Follow-ups:** the next-question prompt gets the previous question, answer and evaluation, so a weak answer leads to a probing follow-up on the same topic and a strong answer moves to a new topic. Target length is 5 questions for HR, Technical, Managerial, Project and Challenge, and 6 for Stress.

## Notes and limitations

- AI features need an internet connection and a valid Gemini key.
- Resume parsing works on text-based PDF and DOCX files only, up to 5 MB. Scanned/image PDFs need OCR, which is not included.
- Voice input depends on browser support and microphone permission. It works best in Chrome or Edge on `localhost` or HTTPS; typing always works.
- The app uses a single SQLite file and has no password reset or email verification. It is meant for local use or a small deployment.
- The scores are practice feedback from an AI model, not a prediction of real interview results.

## Troubleshooting

| Problem | Fix |
|---|---|
| AI features say the AI is not configured | Add `GEMINI_API_KEY` to `server/.env` and restart the backend. |
| 429 or rate-limit errors from Gemini | Wait a few seconds and retry. The backend retries and falls back to other Gemini models automatically. |
| Resume upload says no text could be extracted | The PDF is probably scanned. Export a text-based PDF from Word/Google Docs, or upload a DOCX. |
| Mic button is disabled or does nothing | Use Chrome or Edge on `localhost` or HTTPS and allow microphone access. Typing works everywhere. |
| Frontend shows network errors | Make sure the backend is running on port 8000. |
| Want a clean database | Stop the backend, delete `server/mockmate.db`, and start it again. |

## Possible next steps

- Deploy the backend on Render or Railway and the frontend on Vercel or Netlify, with environment variables for the API URL and origins.
- Add OCR for scanned resumes, password reset, and PDF export of the interview report.
- Expand the question bank and add timed full-length interview sets.

## Author

Vachaspati Tiwari
