# MockMate — AI Mock Interview Coach

MockMate is a web application that helps students prepare for campus placements by practising realistic mock interviews. A student uploads their resume, attends an AI-generated interview in text or voice mode, gets every answer evaluated, and receives a detailed report with a personalised improvement roadmap.

**Project Based Learning (PBL) — Machine Learning I (TBD501)**  
BCA (AI & DS), Department of Computer Applications, Graphic Era Hill University, Haldwani Campus

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/landing.png" alt="MockMate landing page" /></td>
    <td width="50%"><img src="docs/screenshots/dashboard.png" alt="MockMate dashboard" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/interview-room.png" alt="Mock interview room" /></td>
    <td><img src="docs/screenshots/report.png" alt="Interview report" /></td>
  </tr>
</table>

## Key Features

- **Resume Analyzer:** Upload a PDF or DOCX resume to get a quality score, ATS check, extracted skills, recommended roles and section-wise feedback.
- **Job Description Matcher:** Compare the resume against a job description to see matched skills, missing keywords and topics to improve.
- **AI Mock Interviews:** Practise HR, Technical, Managerial, Project Deep-Dive and Stress interviews, with questions generated from the resume or a chosen topic.
- **Live Voice Interview:** Questions can be read aloud and answers can be given by microphone or by typing.
- **Instant Answer Evaluation:** Every answer is scored on relevance, technical accuracy, clarity and confidence, with useful feedback.
- **Adaptive Follow-up Questions:** The next question changes based on the previous answer, probing weak areas.
- **Detailed Interview Report:** Shows overall performance, strengths, weaknesses, weak topics, skill verification and improved model answers.
- **Interview Readiness Score:** Combines resume quality and recent interview performance into one readiness score.
- **Progress Tracking and Comparison:** Score trend chart, last-vs-previous attempt comparison, recurring weak topics and repeated mistakes.
- **Personalised Roadmap and Daily Challenge:** A 5-day improvement plan with tickable tasks, plus five daily practice questions.
- **Question Bank:** 57 curated HR, technical, SQL, project and company-specific questions with answer frameworks.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Chart.js, Web Speech API
- **Backend:** Python, FastAPI, SQLAlchemy, SQLite, JWT authentication, PyMuPDF, python-docx
- **AI:** Google Gemini API (question generation, answer evaluation, feedback, report, roadmap)
- **Tools:** Git and GitHub, VS Code, npm, pip and virtual environment

## Team and Work Distribution

| Member | Role | Main Responsibilities |
|---|---|---|
| **Vachaspati Tiwari** | Backend and AI Integration | FastAPI backend, database design, user authentication, Gemini API integration for question generation, evaluation, reports, answer improvement and daily challenge, repository maintenance |
| **Raj Prajapati** | Resume and Insights Module | Resume upload and parsing (PDF/DOCX), Resume Analyzer and JD Matcher logic, progress and roadmap features, question bank data, backend testing for these modules |
| **Prerana Anand** | Frontend and UI/UX | React and Vite frontend, Tailwind CSS interface, all screens (landing, login/signup, dashboard, resume, interview room, report, progress, roadmap, question bank), charts, voice input UI and responsive layout |
| **Akshita Singh** | Research, Content and Quality Assurance | Problem research and literature review, question bank review, interview content validation, feature testing and QA, documentation, presentation and demo coordination |

All team members contributed to integration testing, review and the final project demonstration.

## Getting Started

### Requirements

- Python 3.11 or newer
- Node.js 18 or newer
- A free Gemini API key from <https://aistudio.google.com/apikey>

### Run the Backend

```powershell
cd server
Copy-Item .env.example .env
# Add your GEMINI_API_KEY to server/.env
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

### Run the Frontend

In a second terminal:

```powershell
cd client
npm install
npm run dev
```

Open <http://localhost:5173>. On Windows, `start-backend.bat` and `start-frontend.bat` can also be used to start both servers.

## Deployment

The project is prepared for a free split deployment: **Vercel** (or Netlify) for the React client, **Render** for the FastAPI backend and **Neon Postgres** for persistence. Configuration files `render.yaml`, `client/vercel.json`, `client/netlify.toml` and `server/.env.example` are included, along with per-IP rate limiting and production defaults in the backend. See **[DEPLOYMENT.md](DEPLOYMENT.md)** for the complete step-by-step guide, environment variable reference and troubleshooting table.

## Future Scope

- Support for scanned resumes using OCR and password reset for accounts
- PDF export of interview reports
- Larger question bank and more company-specific interview sets, plus a faculty analytics view

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
