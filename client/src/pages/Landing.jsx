import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileText,
  Gauge,
  Map,
  MessageSquare,
  Mic,
  ShieldAlert,
  Target,
  Upload,
  Users,
  Wand2,
} from "lucide-react";
import Logo from "../components/Logo";
import { Badge, Button, Card, ScoreRing } from "../components/UI";
import { useAuth } from "../lib/auth";

const FEATURES = [
  {
    icon: FileText,
    title: "Smart Resume Analyzer",
    desc: "Upload a PDF or DOCX resume. Get a quality score, ATS compatibility check, missing skills and weak sections in seconds.",
  },
  {
    icon: MessageSquare,
    title: "Resume-Based AI Interview",
    desc: "Questions generated from your real skills and projects, with dynamic follow-ups that probe your previous answers.",
  },
  {
    icon: Mic,
    title: "Live Voice Mock Interview",
    desc: "Hear each question read aloud and answer by speaking or typing. Built-in speech-to-text with a live interview timer.",
  },
  {
    icon: Gauge,
    title: "AI Performance Evaluation",
    desc: "Every answer is scored on relevance, accuracy, clarity and confidence — with specific feedback, not generic advice.",
  },
  {
    icon: Wand2,
    title: "Answer Improvement Simulator",
    desc: "See your original answer side-by-side with a stronger model answer and exactly what changed.",
  },
  {
    icon: Target,
    title: "Interview Readiness Score",
    desc: "One honest number that blends your resume quality with real interview performance, so you know when you're ready.",
  },
  {
    icon: ShieldAlert,
    title: "Stress Mode",
    desc: "Rapid-fire questions, strict countdowns and auto-escalating difficulty to train your nerve under pressure.",
  },
  {
    icon: BarChart3,
    title: "Job Description Matcher",
    desc: "Paste any job description to see matched keywords, missing skills, role suitability and what to learn next.",
  },
  {
    icon: Map,
    title: "Progress Memory & Roadmap",
    desc: "Compare last interview vs today topic-by-topic, spot repeated mistakes, and follow a personalised 5-day plan.",
  },
];

const STATS = ["Resume + ATS analysis", "Voice & text interviews", "Real-time AI scoring", "Personalised roadmap"];

const STEPS = [
  { icon: Upload, title: "Upload your resume", desc: "Get an instant quality score, ATS check and skill gaps." },
  { icon: Mic, title: "Practice with AI", desc: "Take realistic HR, technical, project or stress interviews." },
  { icon: Gauge, title: "Review your report", desc: "See scores, strengths, weak topics and improved answers." },
  { icon: Map, title: "Follow your roadmap", desc: "Tick off daily tasks and watch your readiness score grow." },
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
        <div className="glow -top-40 left-1/4 h-[420px] w-[420px] bg-brand-600/25" />
        <div className="glow right-0 top-20 h-96 w-96 bg-aqua-500/15" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#how" className="transition hover:text-white">
              How it works
            </a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Link to="/dashboard">
                <Button size="sm">
                  Open dashboard <ArrowRight size={15} />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:block">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm">Get started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-20">
        <div className="animate-fade-up">
          <Badge tone="violet">
            <span className="h-1.5 w-1.5 rounded-full bg-aqua-400" /> AI Interview Coach for students
          </Badge>
          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
            Walk into your next interview{" "}
            <span className="gradient-text">knowing you're ready.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400">
            MockMate analyses your resume, runs realistic AI mock interviews in text or voice, and gives you the
            score, feedback and a personal roadmap to improve — built for placement season.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={user ? "/dashboard" : "/signup"}>
              <Button size="lg">
                {user ? "Go to dashboard" : "Start practising free"} <ArrowRight size={18} />
              </Button>
            </Link>
            <Link to={user ? "/interview" : "/login"}>
              <Button variant="outline" size="lg">
                <Mic size={17} /> {user ? "Start a mock interview" : "I already have an account"}
              </Button>
            </Link>
          </div>
          <ul className="mt-9 grid gap-2.5 text-sm text-slate-400 sm:grid-cols-2">
            {STATS.map((s) => (
              <li key={s} className="flex items-center gap-2">
                <CheckCircle2 size={16} className="shrink-0 text-emerald-400" /> {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Hero visual */}
        <div className="relative mx-auto w-full max-w-md animate-fade-up lg:max-w-none">
          <Card className="relative overflow-hidden p-4 shadow-2xl shadow-brand-950/40 sm:p-5">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-aqua-400 text-ink-950">
                  <Mic size={15} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">MockMate AI</p>
                  <p className="text-[11px] text-slate-500">Technical Interview · Medium</p>
                </div>
              </div>
              <Badge tone="rose">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" /> 04:12
              </Badge>
            </div>

            <div className="space-y-3 py-4">
              <div className="flex gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-500/20 text-brand-300">
                  <MessageSquare size={14} />
                </span>
                <div className="rounded-2xl rounded-tl-md border border-white/[0.07] bg-white/[0.05] px-3.5 py-2.5 text-sm text-slate-200">
                  Explain how you would scale your project to handle 10,000 users.
                </div>
              </div>
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-gradient-to-r from-brand-500/90 to-aqua-400/80 px-3.5 py-2.5 text-sm text-ink-950">
                  I'd start with caching, pagination and indexes, then move heavy work to background jobs…
                </div>
              </div>
              <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.06] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-300">AI Feedback · Answer 4</span>
                  <span className="font-display text-sm font-bold text-white">81 / 100</span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-center text-[11px]">
                  {[
                    ["Relevance", 86],
                    ["Accuracy", 80],
                    ["Clarity", 82],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-white/[0.04] px-2 py-1.5">
                      <p className="font-semibold text-white">{v}</p>
                      <p className="text-slate-500">{k}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Card className="absolute -bottom-10 -left-3 hidden w-52 items-center gap-3 border-white/10 bg-ink-900/90 p-3 shadow-xl sm:flex animate-float">
            <ScoreRing value={82} size={64} stroke={6} />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Readiness</p>
              <p className="text-sm font-semibold text-white">Strong</p>
              <p className="text-[11px] text-emerald-300">+7 vs last week</p>
            </div>
          </Card>

          <Card className="absolute -right-3 -top-5 hidden items-center gap-2 border-white/10 bg-ink-900/90 px-3.5 py-2.5 shadow-xl sm:flex">
            <FileText size={16} className="text-aqua-300" />
            <div>
              <p className="text-[11px] leading-none text-slate-500">ATS Score</p>
              <p className="text-sm font-bold leading-tight text-white">78 / 100</p>
            </div>
          </Card>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="cyan">Everything in one place</Badge>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            From nervous to <span className="gradient-text">interview-ready</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Ten connected modules that work together — your resume feeds the interview, the interview feeds your
            report, and the report feeds your roadmap.
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="card-hover p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/25 to-aqua-400/10 text-brand-300 ring-1 ring-brand-400/20">
                <f.icon size={20} />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-white">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-24">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="violet">Simple workflow</Badge>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">How it works</h2>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Card key={s.title} className="relative p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/20">
                  <s.icon size={19} />
                </span>
                <span className="font-display text-2xl font-extrabold text-white/10">0{i + 1}</span>
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-white">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{s.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-brand-400/20 bg-gradient-to-br from-brand-600/30 via-ink-900 to-aqua-500/15 px-6 py-12 text-center sm:px-12">
          <div className="glow left-1/2 top-0 h-56 w-72 -translate-x-1/2 bg-brand-500/30" />
          <h2 className="relative font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Your next interview could be your best one.
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Create a free account, upload your resume and take your first mock interview in under five minutes.
          </p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <Link to={user ? "/dashboard" : "/signup"}>
              <Button size="lg">
                {user ? "Open dashboard" : "Create free account"} <ArrowRight size={18} />
              </Button>
            </Link>
            <Link to={user ? "/questions" : "/login"}>
              <Button variant="outline" size="lg">
                <Users size={17} /> {user ? "Browse question bank" : "Sign in"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.06] px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Logo size="sm" />
          <p className="text-xs text-slate-500">AI Interview Coach · Built as a college PBL project</p>
          <p className="text-xs text-slate-600">© {new Date().getFullYear()} MockMate</p>
        </div>
      </footer>
    </div>
  );
}
