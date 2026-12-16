import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Clock, FileText, Lock, Mic, Timer, Upload } from "lucide-react";
import { Badge, Button, Card, PageHeader, Switch, cn } from "../components/UI";
import api, { errMsg } from "../lib/api";
import { MODE_META, MODE_OPTIONS, TECH_TOPICS, modeMeta } from "../lib/meta";

const DIFFICULTY_OPTIONS = [
  { id: "Easy", desc: "Fresher basics" },
  { id: "Medium", desc: "Applied & practical" },
  { id: "Hard", desc: "Deep & tricky" },
];

const QUESTION_COUNT = { hr: 5, technical: 5, managerial: 5, project: 5, stress: 6 };

export default function InterviewSetup() {
  const navigate = useNavigate();
  const [hasResume, setHasResume] = useState(null);
  const [resume, setResume] = useState(null);
  const [mode, setMode] = useState("technical");
  const [difficulty, setDifficulty] = useState("Medium");
  const [useResume, setUseResume] = useState(true);
  const [topic, setTopic] = useState("");
  const [voice, setVoice] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    api
      .get("/auth/me")
      .then((r) => setHasResume(!!r.data.has_resume))
      .catch(() => setHasResume(false));
    api
      .get("/resume/latest")
      .then((r) => setResume(r.data.analysis ? r.data : null))
      .catch(() => {});
  }, []);

  const meta = modeMeta(mode);
  const needsResume = mode === "project";
  const resumeMissingForMode = needsResume && !hasResume;
  const effectiveSource =
    mode === "technical" ? (useResume && hasResume ? "resume" : "topic") : hasResume ? "resume" : "general";

  const diffLabel = mode === "stress" ? "Auto-escalating" : difficulty;
  const contextLabel =
    mode === "technical"
      ? effectiveSource === "resume"
        ? "Your resume"
        : topic.trim() || "Pick a topic"
      : needsResume
        ? "Your resume projects"
        : hasResume
          ? "Personalised from your resume"
          : "General questions";

  const start = async () => {
    if (resumeMissingForMode) {
      toast.error("Upload and analyze your resume to start a Project Deep-Dive.");
      return;
    }
    if (mode === "technical" && effectiveSource === "topic" && topic.trim().length < 2) {
      toast.error("Choose or type a topic to practise.");
      return;
    }
    setStarting(true);
    try {
      const payload = {
        mode,
        difficulty: mode === "stress" ? "Auto" : difficulty,
        source: mode === "technical" ? effectiveSource : mode === "project" ? "resume" : hasResume ? "resume" : "general",
        topic: mode === "technical" && effectiveSource === "topic" ? topic.trim() : "",
        use_voice: voice,
      };
      const { data } = await api.post("/interviews", payload);
      navigate(`/interview/${data.id}`);
    } catch (err) {
      toast.error(errMsg(err));
      setStarting(false);
    }
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="New Mock Interview"
        subtitle="Pick a mode, set the difficulty and let the AI interviewer take it from there. Every answer is scored in real time."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Mode */}
          <Card className="p-5">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500/15 text-xs font-bold text-brand-300">
                1
              </span>
              <h2 className="font-display text-base font-semibold text-white">Choose interview mode</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {MODE_OPTIONS.map((m) => {
                const info = MODE_META[m];
                const active = mode === m;
                const locked = m === "project" && hasResume === false;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={cn(
                      "group relative rounded-2xl border p-4 text-left transition-all",
                      active
                        ? "border-brand-400/60 bg-gradient-to-br from-brand-500/15 to-aqua-400/[0.06] shadow-lg shadow-brand-950/30 ring-1 ring-brand-400/30"
                        : "border-white/[0.07] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.05]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-xl ring-1 transition",
                          active
                            ? "bg-brand-500/25 text-brand-200 ring-brand-400/30"
                            : "bg-white/[0.04] text-slate-400 ring-white/[0.06] group-hover:text-slate-200"
                        )}
                      >
                        <info.icon size={19} />
                      </span>
                      {locked && (
                        <Badge tone="amber">
                          <Lock size={10} /> Resume needed
                        </Badge>
                      )}
                      {active && <span className="h-2.5 w-2.5 rounded-full bg-aqua-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />}
                    </div>
                    <p className="mt-3 text-sm font-semibold text-white">{info.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{info.desc}</p>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Difficulty */}
          <Card className="p-5">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500/15 text-xs font-bold text-brand-300">
                2
              </span>
              <h2 className="font-display text-base font-semibold text-white">Difficulty</h2>
            </div>
            {mode === "stress" ? (
              <div className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-500/[0.07] p-4 text-sm text-rose-100/90">
                <Timer size={18} className="mt-0.5 shrink-0 text-rose-300" />
                <p>
                  <span className="font-semibold text-rose-200">Auto-escalating:</span> Stress Mode starts Easy and ramps up to Hard.
                  Each question has a strict countdown (45s → 32s → 22s) and the difficulty increases as you go.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                {DIFFICULTY_OPTIONS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDifficulty(d.id)}
                    className={cn(
                      "rounded-xl border px-3 py-3 text-center transition",
                      difficulty === d.id
                        ? "border-brand-400/60 bg-brand-500/15 text-white ring-1 ring-brand-400/25"
                        : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:border-white/15 hover:text-slate-200"
                    )}
                  >
                    <p className="text-sm font-semibold">{d.id}</p>
                    <p className="mt-0.5 text-[11px] opacity-70">{d.desc}</p>
                  </button>
                ))}
              </div>
            )}
          </Card>

          {/* Context */}
          <Card className="p-5">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500/15 text-xs font-bold text-brand-300">
                3
              </span>
              <h2 className="font-display text-base font-semibold text-white">Interview context</h2>
            </div>

            {mode === "technical" ? (
              <div className="space-y-4">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={hasResume === false}
                    onClick={() => setUseResume(true)}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition disabled:cursor-not-allowed disabled:opacity-50",
                      useResume && hasResume
                        ? "border-brand-400/60 bg-brand-500/10 ring-1 ring-brand-400/25"
                        : "border-white/[0.07] bg-white/[0.02] hover:border-white/15"
                    )}
                  >
                    <p className="flex items-center gap-2 text-sm font-semibold text-white">
                      <FileText size={15} className="text-brand-300" /> Use my resume
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {hasResume === false ? "No resume analyzed yet — upload one first." : "Questions on your listed skills and projects."}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUseResume(false)}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition",
                      !useResume || !hasResume
                        ? "border-brand-400/60 bg-brand-500/10 ring-1 ring-brand-400/25"
                        : "border-white/[0.07] bg-white/[0.02] hover:border-white/15"
                    )}
                  >
                    <p className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Mic size={15} className="text-aqua-300" /> Pick a topic
                    </p>
                    <p className="mt-1 text-xs text-slate-400">Focus on one subject of your choice.</p>
                  </button>
                </div>

                {(!useResume || !hasResume) && (
                  <div>
                    <label className="label">Topic</label>
                    <div className="flex flex-wrap gap-2">
                      {TECH_TOPICS.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTopic(t)}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                            topic === t
                              ? "border-brand-400/60 bg-brand-500/20 text-white"
                              : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200"
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <input
                      className="input mt-3"
                      placeholder="Or type any topic, e.g. Python OOP, SQL joins, Operating Systems…"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      maxLength={80}
                    />
                  </div>
                )}
              </div>
            ) : mode === "project" ? (
              hasResume ? (
                <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] p-4 text-sm leading-relaxed text-slate-300">
                  The interviewer will deep-dive into your resume projects
                  {resume?.analysis?.projects?.length ? (
                    <>
                      {" "}
                      — <span className="font-medium text-emerald-200">{(resume.analysis.projects || []).slice(0, 3).map((p) => p.title).join(", ")}</span> —
                    </>
                  ) : (
                    " "
                  )}
                  covering motivation, architecture, tech choices, challenges, database design, scalability and trade-offs.
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4 text-sm text-amber-100/90">
                  <p>You need an analyzed resume to start a Project Deep-Dive.</p>
                  <Link to="/resume">
                    <Button size="sm" variant="outline">
                      <Upload size={14} /> Upload resume
                    </Button>
                  </Link>
                </div>
              )
            ) : mode === "stress" ? (
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm leading-relaxed text-slate-300">
                Rapid-fire questions with a countdown per question. Difficulty escalates from Easy to Hard, and the interviewer
                may challenge your previous answer.{" "}
                {hasResume
                  ? "Questions will use your resume for personalisation."
                  : "Upload a resume for personalised questions."}
              </div>
            ) : (
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm leading-relaxed text-slate-300">
                {hasResume
                  ? "Questions will be personalised using the skills, projects and experience from your resume."
                  : "No resume analyzed yet — this interview will use general questions."}{" "}
                {!hasResume && (
                  <Link to="/resume" className="font-semibold text-brand-300 hover:text-brand-200">
                    Upload a resume →
                  </Link>
                )}
              </div>
            )}
          </Card>

          {/* Options */}
          <Card className="p-5">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500/15 text-xs font-bold text-brand-300">
                4
              </span>
              <h2 className="font-display text-base font-semibold text-white">Options</h2>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="max-w-md">
                <p className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Mic size={15} className="text-brand-300" /> Voice mode
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  The interviewer reads each question aloud and you can answer with your microphone (browser speech-to-text).
                  You can always type instead. Works best in Chrome or Edge.
                </p>
              </div>
              <Switch checked={voice} onChange={setVoice} />
            </div>
          </Card>
        </div>

        {/* Summary */}
        <div>
          <Card className="sticky top-6 p-5">
            <h2 className="font-display text-base font-semibold text-white">Interview summary</h2>
            <div className="mt-4 space-y-3 text-sm">
              {[
                ["Mode", meta.label],
                ["Difficulty", diffLabel],
                ["Context", contextLabel],
                ["Questions", `${QUESTION_COUNT[mode]}`],
                ["Voice mode", voice ? "On" : "Off"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-3 border-b border-white/[0.05] pb-3 last:border-0 last:pb-0">
                  <span className="text-slate-500">{k}</span>
                  <span className="text-right font-medium text-slate-200">{v}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-2.5 text-xs text-slate-400">
              <Clock size={14} className="shrink-0 text-aqua-300" />
              <span>
                About {mode === "stress" ? "5–7" : "10–15"} minutes. Every answer is scored instantly.
              </span>
            </div>

            <Button className="mt-5 w-full" size="lg" onClick={start} loading={starting} disabled={resumeMissingForMode}>
              {!starting && <ArrowRight size={17} />} Start interview
            </Button>
            <p className="mt-3 text-center text-[11px] text-slate-500">
              You can end early and still get a full report.
            </p>

            {!hasResume && hasResume !== null && (
              <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3.5">
                <p className="text-xs font-semibold text-amber-200">Get a better interview</p>
                <p className="mt-1 text-xs leading-relaxed text-amber-100/70">
                  Upload your resume so the AI asks about your real skills and projects — and unlocks the readiness score.
                </p>
                <Link to="/resume">
                  <Button variant="outline" size="sm" className="mt-2.5">
                    <Upload size={14} /> Upload resume
                  </Button>
                </Link>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
