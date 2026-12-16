import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BarChart3,
  FileText,
  Gauge,
  Map,
  MessageSquare,
  Mic,
  ShieldAlert,
  Target,
  Upload,
  Wand2,
} from "lucide-react";
import Logo from "../components/Logo";
import RingField from "../components/RingField";
import { useAuth } from "../lib/auth";

const FEATURES = [
  {
    icon: FileText,
    title: "Resume Analyzer",
    desc: "Upload a PDF or DOCX. Get a quality score, ATS check, missing keywords and the weak sections worth rewriting.",
  },
  {
    icon: MessageSquare,
    title: "Resume-based AI interview",
    desc: "Questions pulled from your real skills and projects, with follow-ups that probe what you actually said.",
  },
  {
    icon: Mic,
    title: "Voice or text mock interview",
    desc: "Hear each question read aloud and answer by speaking or typing. Every session runs on a live timer.",
  },
  {
    icon: Gauge,
    title: "Answer-by-answer scoring",
    desc: "Relevance, accuracy, clarity and confidence scored in real time, with notes on what was missing.",
  },
  {
    icon: Wand2,
    title: "Answer Improvement Simulator",
    desc: "Put your answer beside a stronger model answer and see exactly what changed, sentence by sentence.",
  },
  {
    icon: Target,
    title: "Interview Readiness Score",
    desc: "One honest number: 60% recent interview performance, 40% resume quality. Know when you are ready.",
  },
  {
    icon: ShieldAlert,
    title: "Stress Mode",
    desc: "Rapid-fire questions, shrinking countdowns and rising difficulty, built to steady your nerve under pressure.",
  },
  {
    icon: BarChart3,
    title: "Job Description Matcher",
    desc: "Paste any job description to see matched keywords, missing skills, role fit and what to learn next.",
  },
  {
    icon: Map,
    title: "Progress memory and roadmap",
    desc: "Compare last interview with today topic by topic, spot repeated mistakes and work a five-day plan.",
  },
];

const STEPS = [
  {
    icon: Upload,
    no: "01",
    label: "Step 01",
    title: "Bring your resume",
    desc: "Upload it once. The analyzer returns a quality score, an ATS check and the skills you should be showing.",
    mins: "2 min",
  },
  {
    icon: Mic,
    no: "02",
    label: "Step 02",
    title: "Sit the interview",
    desc: "Pick HR, technical, managerial, project or stress mode. Answer in your voice or type, and get scored live.",
    mins: "10–15 min",
  },
  {
    icon: Gauge,
    no: "03",
    label: "Step 03",
    title: "Read the report",
    desc: "See the breakdown, strengths, weak topics and an improved version of your weakest answers.",
    mins: "5 min",
  },
  {
    icon: Map,
    no: "04",
    label: "Step 04",
    title: "Work the roadmap",
    desc: "Tick off daily tasks and practice questions until your readiness score says you are ready.",
    mins: "5 days",
  },
];

const META = [
  ["Resume", "Score + ATS check"],
  ["Interviews", "6 modes · voice or text"],
  ["Readiness", "60% practice · 40% resume"],
];

function NavAction({ user }) {
  if (user) {
    return (
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 rounded-[7px] bg-paper px-3.5 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink transition hover:bg-[#fbfaf6]"
      >
        Dashboard <ArrowUpRight size={13} />
      </Link>
    );
  }
  return (
    <>
      <Link
        to="/login"
        className="hidden px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/65 transition hover:text-paper sm:inline-flex"
      >
        Sign in
      </Link>
      <Link
        to="/signup"
        className="inline-flex items-center gap-1.5 rounded-[7px] bg-paper px-3.5 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink transition hover:bg-[#fbfaf6]"
      >
        Get started <ArrowUpRight size={13} />
      </Link>
    </>
  );
}

export default function Landing() {
  const { user } = useAuth();

  const primaryTo = user ? "/dashboard" : "/signup";
  const secondaryTo = user ? "/interview" : "/login";

  return (
    <div className="min-h-screen overflow-x-clip bg-paper text-ink">
      {/* Floating pill nav */}
      <header className="fixed inset-x-3 top-4 z-50 mx-auto max-w-[840px]">
        <div className="grain-dark relative flex items-center justify-between gap-2 overflow-hidden rounded-[10px] bg-[#161614] px-2 py-2 text-paper shadow-[0_20px_44px_-20px_rgba(22,22,20,0.6)]">
          <Link to="/" className="relative z-10 flex items-center gap-2.5 py-1 pl-1.5 pr-2">
            <span className="h-7 w-7 shrink-0 rounded-[5px] bg-[radial-gradient(rgba(241,239,232,0.95)_1.05px,transparent_1.25px)] bg-[length:4.2px_4.2px] bg-center ring-1 ring-paper/15" />
            <span className="font-display text-[15px] font-semibold tracking-[-0.03em] text-paper">MockMate</span>
          </Link>

          <nav className="relative z-10 hidden items-center md:flex" aria-label="Primary">
            <a
              href="#features"
              className="px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/65 transition hover:text-paper"
            >
              Features
            </a>
            <a
              href="#how"
              className="px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/65 transition hover:text-paper"
            >
              How it works
            </a>
            <a
              href="#start"
              className="px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/65 transition hover:text-paper"
            >
              Start
            </a>
          </nav>

          <div className="relative z-10 flex items-center gap-1">
            <NavAction user={user} />
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="grid min-h-screen lg:grid-cols-2" aria-label="Introduction">
        <div className="flex flex-col px-6 pb-9 pt-32 sm:px-10 sm:pt-36 lg:pl-[clamp(2.5rem,6vw,6.5rem)] lg:pr-12 lg:pt-36 xl:pr-16">
          <div className="max-w-[600px] lg:pt-[8vh]">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink/85 sm:text-[12px]">
              Built for placement season.
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.5rem,4.15vw,4rem)] font-medium leading-[1.01] tracking-[-0.042em] text-ink">
              Practice that doesn't
              <br className="hidden sm:block" /> go easy on you.
            </h1>
            <p className="mt-6 max-w-[47ch] text-[15px] leading-[1.65] text-ink/65 sm:text-[16.5px]">
              MockMate reads your resume, runs realistic AI mock interviews by voice or text, and scores every
              answer. Then it builds a five-day plan to close the gaps, before a recruiter ever sees you.
            </p>
            <p className="mt-5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink/75">
              For students who want offers, not surprises.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-1.5">
              <Link
                to={primaryTo}
                className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-paper transition-all duration-200 hover:bg-[#2b2b26] active:translate-y-px"
              >
                {user ? "Open dashboard" : "Start practising"} <ArrowUpRight size={14} />
              </Link>
              <Link
                to={secondaryTo}
                className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-paper/90 transition-all duration-200 hover:bg-[#2b2b26] hover:text-paper active:translate-y-px"
              >
                {user ? "New interview" : "Sign in"}
              </Link>
            </div>
          </div>

          <dl className="mt-16 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3 lg:mt-auto lg:pt-16">
            {META.map(([label, value]) => (
              <div key={label}>
                <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-ink/85">{label}</dt>
                <dd className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-ink/50">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Dark ring panel */}
        <div className="relative h-[340px] overflow-hidden bg-[#161614] text-paper sm:h-[440px] lg:h-auto lg:min-h-screen">
          <RingField className="absolute inset-0 h-full w-full" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_58%_46%,transparent_0%,rgba(22,22,20,0.18)_46%,rgba(22,22,20,0.72)_100%)]" />
          <div className="grain-dark pointer-events-none absolute inset-0" />

          {/* small dark tab on the seam, echoing the reference */}
          <span className="absolute bottom-5 left-0 hidden h-9 w-2 rounded-r-[4px] bg-[#161614] lg:block" />

          <a
            href="#features"
            className="absolute bottom-6 right-6 z-10 inline-flex items-center gap-2 rounded-full bg-[#f6f4ee] px-3.5 py-1.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink shadow-[0_10px_24px_-12px_rgba(0,0,0,0.6)] transition hover:bg-[#fffdf8] active:translate-y-px sm:bottom-8 sm:right-8"
          >
            Learn more <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      {/* 01 / Features */}
      <section id="features" className="scroll-mt-24 border-t border-ink/10 bg-paper">
        <div className="mx-auto max-w-[1320px] px-6 py-20 sm:px-10 lg:px-[clamp(2.5rem,6vw,6.5rem)] lg:py-28">
          <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink/50">01 / What's inside</p>
              <h2 className="mt-4 max-w-[15ch] font-display text-[clamp(2rem,3.5vw,3.1rem)] font-medium leading-[1.03] tracking-[-0.038em] text-ink">
                Everything you need to walk in prepared.
              </h2>
            </div>
            <p className="max-w-sm text-[15px] leading-relaxed text-ink/60 lg:pb-1">
              Nine connected modules. Your resume feeds the interview, every answer feeds your report, and the
              report feeds a plan for the week before placement day.
            </p>
          </div>

          <div className="mt-12 border-b border-ink/12">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="group grid grid-cols-1 gap-x-6 gap-y-1.5 border-t border-ink/12 py-5 transition-colors duration-200 hover:bg-ink/[0.028] sm:grid-cols-[46px_268px_1fr] sm:items-baseline sm:px-3"
              >
                <span className="font-mono text-[10.5px] tracking-[0.08em] text-ink/40">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="flex items-center gap-2.5 font-display text-[19px] font-medium leading-snug tracking-[-0.02em] text-ink transition-transform duration-300 group-hover:translate-x-1">
                  <f.icon size={17} strokeWidth={1.75} className="shrink-0 text-ink/50" />
                  {f.title}
                </h3>
                <p className="max-w-2xl text-sm leading-relaxed text-ink/60">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02 / How it works */}
      <section id="how" className="scroll-mt-24 border-t border-ink/10 bg-[#e9e6dc]">
        <div className="mx-auto max-w-[1320px] px-6 py-20 sm:px-10 lg:px-[clamp(2.5rem,6vw,6.5rem)] lg:py-28">
          <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink/50">02 / The loop</p>
              <h2 className="mt-4 max-w-[16ch] font-display text-[clamp(2rem,3.5vw,3.1rem)] font-medium leading-[1.03] tracking-[-0.038em] text-ink">
                Four steps. No wasted attempts.
              </h2>
            </div>
            <p className="max-w-sm text-[15px] leading-relaxed text-ink/60 lg:pb-1">
              Each step hands the next one something useful. A resume sharpens the questions, the interview
              sharpens the report, and the report sharpens the plan.
            </p>
          </div>

          <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-ink/12 bg-ink/12 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <li key={s.no} className="flex flex-col bg-[#e9e6dc] p-6 lg:min-h-[300px]">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink/45">{s.label}</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink/15 bg-paper/60 text-ink/75">
                    <s.icon size={16} strokeWidth={1.75} />
                  </span>
                </div>
                <p className="mt-8 font-display text-[56px] font-medium leading-none tracking-[-0.06em] text-ink">
                  {s.no}
                </p>
                <h3 className="mt-7 font-display text-[19px] font-medium tracking-[-0.02em] text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{s.desc}</p>
                <p className="mt-5 border-t border-ink/10 pt-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink/45">
                  About {s.mins}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 03 / Start */}
      <section id="start" className="relative scroll-mt-24 overflow-hidden bg-[#161614] text-paper">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[58%] text-paper opacity-70 md:block">
          <RingField className="h-full w-full" spin={false} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#161614] via-[#161614]/55 to-transparent" />
        </div>
        <div className="grain-dark pointer-events-none absolute inset-0" />

        <div className="relative mx-auto max-w-[1320px] px-6 pb-10 pt-20 sm:px-10 lg:px-[clamp(2.5rem,6vw,6.5rem)] lg:pb-12 lg:pt-28">
          <div className="max-w-[600px]">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-paper/50">03 / Start here</p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.04em] text-paper">
              Your next interview could be your best one.
            </h2>
            <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-paper/65">
              Create a free account, upload your resume and finish your first mock interview in under fifteen
              minutes. The report tells you exactly what to work on next.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <Link
                to={user ? "/dashboard" : "/signup"}
                className="inline-flex items-center gap-2 rounded-lg bg-paper px-5 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink transition-all duration-200 hover:bg-[#fbfaf6] active:translate-y-px"
              >
                {user ? "Open dashboard" : "Create free account"} <ArrowUpRight size={14} />
              </Link>
              <Link
                to={user ? "/questions" : "/login"}
                className="inline-flex items-center gap-2 rounded-lg border border-paper/25 px-5 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-paper transition-all duration-200 hover:border-paper/60 hover:bg-paper/[0.06] active:translate-y-px"
              >
                {user ? "Browse question bank" : "Sign in"}
              </Link>
            </div>
          </div>

          <footer className="mt-20 flex flex-col gap-4 border-t border-paper/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Logo size="sm" tone="light" />
            <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-paper/45">
              AI Interview Coach · College PBL Project
            </p>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-paper/45">
              © {new Date().getFullYear()} MockMate
            </p>
          </footer>
        </div>
      </section>
    </div>
  );
}
