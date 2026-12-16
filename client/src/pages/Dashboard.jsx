import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  FileText,
  Gauge,
  Mic,
  Play,
  RefreshCw,
  Sparkles,
  Target,
  Upload,
} from "lucide-react";
import { Badge, Bar, Button, Card, EmptyState, PageHeader, ScoreRing, Spinner, cn } from "../components/UI";
import { useAuth } from "../lib/auth";
import api, { errMsg } from "../lib/api";
import { DIFF_TONE, modeMeta } from "../lib/meta";
import { fmtDateTime, timeAgo } from "../lib/format";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const QUICK_ACTIONS = [
  { to: "/resume", icon: FileText, title: "Analyze resume", desc: "Score, ATS check and skill gaps", tone: "violet" },
  { to: "/interview", icon: Mic, title: "Mock interview", desc: "HR, technical, project or stress", tone: "cyan" },
  { to: "/resume?tab=jd", icon: Briefcase, title: "JD matcher", desc: "Compare your resume to a job", tone: "amber" },
  { to: "/roadmap", icon: Target, title: "Roadmap", desc: "Your 5-day improvement plan", tone: "green" },
];

const TONE_BG = {
  violet: "from-ink/[0.08] to-ink/[0.015] text-ink ring-ink/15",
  cyan: "from-aqua-400/[0.14] to-aqua-400/[0.03] text-ink/75 ring-ink/12",
  amber: "from-amber-400/[0.16] to-amber-400/[0.03] text-amber-300 ring-amber-400/25",
  green: "from-emerald-400/[0.16] to-emerald-400/[0.03] text-emerald-300 ring-emerald-400/25",
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [reloading, setReloading] = useState(false);

  const load = async (quiet = false) => {
    if (quiet) setReloading(true);
    try {
      const res = await api.get("/dashboard");
      setData(res.data);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
      setReloading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startChallenge = async () => {
    setStarting(true);
    try {
      const { data: iv } = await api.post("/interviews", { mode: "challenge" });
      navigate(`/interview/${iv.id}`);
    } catch (err) {
      toast.error(errMsg(err));
      setStarting(false);
    }
  };

  if (loading) return <Spinner label="Loading your dashboard…" />;
  if (!data) return null;

  const { readiness, stats, resume, recent_interviews, challenge, challenge_error, active_interview } = data;

  return (
    <div className="animate-fade-up">
      <PageHeader
        title={`${greeting()}, ${user?.name?.split(" ")[0] || "there"}.`}
        subtitle="Here's where you stand today. Pick up an interview, check today's challenge or work on your resume."
        actions={
          <Button variant="outline" size="sm" onClick={() => load(true)} loading={reloading}>
            {!reloading && <RefreshCw size={14} />} Refresh
          </Button>
        }
      />

      {active_interview && (
        <Card className="mb-5 flex flex-wrap items-center justify-between gap-3 border-brand-400/25 bg-brand-500/[0.07] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/20 text-brand-300">
              <Play size={16} />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">You have an interview in progress</p>
              <p className="text-xs text-slate-400">
                {modeMeta(active_interview.mode).label} · {active_interview.answered_count}/{active_interview.target_count} answered
              </p>
            </div>
          </div>
          <Link to={`/interview/${active_interview.id}`}>
            <Button size="sm">
              Continue interview <ArrowRight size={15} />
            </Button>
          </Link>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Readiness */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <ScoreRing value={readiness.score} size={156} stroke={11} label={readiness.label} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Interview Readiness Score
                </p>
                {readiness.delta != null && (
                  <Badge tone={readiness.delta >= 0 ? "green" : "rose"}>
                    {readiness.delta >= 0 ? "+" : ""}
                    {readiness.delta} vs last interview
                  </Badge>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {readiness.score == null
                  ? "Upload your resume and complete your first mock interview to unlock your readiness score."
                  : `You are "${readiness.label}". Your score blends resume quality (40%) with your last 5 interview scores (60%).`}
              </p>
              <div className="mt-5 space-y-3.5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Resume quality</span>
                    <span className="font-semibold text-white">{readiness.breakdown.resume ?? "—"}</span>
                  </div>
                  <Bar value={readiness.breakdown.resume || 0} tone="violet" />
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Interview average {readiness.breakdown.interviews_count > 0 && `· ${readiness.breakdown.interviews_count} interview${readiness.breakdown.interviews_count > 1 ? "s" : ""}`}
                    </span>
                    <span className="font-semibold text-white">{readiness.breakdown.interviews ?? "—"}</span>
                  </div>
                  <Bar value={readiness.breakdown.interviews || 0} tone="cyan" />
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link to="/interview">
                  <Button size="sm">
                    <Mic size={15} /> Take a mock interview
                  </Button>
                </Link>
                {!resume && (
                  <Link to="/resume">
                    <Button size="sm" variant="outline">
                      <Upload size={15} /> Upload resume
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Daily challenge */}
        <Card className="flex flex-col p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/30 to-aqua-400/15 text-brand-300 ring-1 ring-brand-400/20">
                <Sparkles size={17} />
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-white">Today's AI Challenge</h2>
                <p className="text-[11px] text-slate-500">5 personalised questions</p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex-1">
            {challenge_error ? (
              <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3 text-xs leading-relaxed text-amber-200/90">
                {challenge_error}
              </div>
            ) : challenge?.questions?.length ? (
              <ol className="space-y-2.5">
                {challenge.questions.map((q, i) => (
                  <li key={i} className="flex gap-2.5 text-[13px] leading-snug text-slate-300">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.06] text-[10px] font-bold text-brand-300">
                      {i + 1}
                    </span>
                    <span className="line-clamp-2">{q.question}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-slate-500">Preparing today's challenge…</p>
            )}
          </div>

          <Button className="mt-5 w-full" onClick={startChallenge} loading={starting} disabled={!challenge?.questions?.length}>
            {!starting && <Play size={15} />} Start challenge
          </Button>
        </Card>
      </div>

      {/* Stats */}
      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: FileText, label: "Resumes analyzed", value: stats.resumes, tone: "violet" },
          { icon: Mic, label: "Interviews completed", value: stats.interviews, tone: "cyan" },
          { icon: Gauge, label: "Average score", value: stats.avg_score != null ? `${stats.avg_score}` : "—", tone: "amber" },
          { icon: Award, label: "Best score", value: stats.best_score != null ? `${stats.best_score}` : "—", tone: "green" },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-3.5 p-4">
            <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ring-1", TONE_BG[s.tone])}>
              <s.icon size={19} />
            </span>
            <div className="min-w-0">
              <p className="font-display text-2xl font-bold leading-none text-white">{s.value}</p>
              <p className="mt-1 truncate text-xs text-slate-500">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_ACTIONS.map((a) => (
          <Link key={a.title} to={a.to}>
            <Card className="card-hover flex items-center gap-3.5 p-4">
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ring-1", TONE_BG[a.tone])}>
                <a.icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{a.title}</p>
                <p className="truncate text-xs text-slate-500">{a.desc}</p>
              </div>
              <ArrowUpRight size={16} className="shrink-0 text-slate-600" />
            </Card>
          </Link>
        ))}
      </div>

      {/* Bottom */}
      <div className="mt-5 grid gap-5 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">Recent interviews</h2>
            <Link to="/progress" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-300 hover:text-brand-200">
              View progress <ArrowRight size={13} />
            </Link>
          </div>
          {recent_interviews.length === 0 ? (
            <EmptyState
              icon={Mic}
              title="No interviews yet"
              text="Take your first mock interview — it takes about 10 minutes."
              className="border-0 bg-transparent py-8 backdrop-blur-none"
              action={
                <Link to="/interview">
                  <Button size="sm">
                    <Mic size={15} /> Start interview
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {recent_interviews.map((iv) => {
                const meta = modeMeta(iv.mode);
                return (
                  <Link key={iv.id} to={`/interview/${iv.id}/report`}>
                    <div className="flex items-center gap-3.5 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-3 transition hover:border-white/10 hover:bg-white/[0.05]">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/12 text-brand-300">
                        <meta.icon size={17} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{meta.label}</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                          <span>{timeAgo(iv.completed_at)}</span>
                          {iv.difficulty && (
                            <>
                              <span>·</span>
                              <span>{iv.difficulty}</span>
                            </>
                          )}
                          <span>·</span>
                          <span>{iv.answered_count} Qs</span>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "font-display text-lg font-bold",
                          iv.overall_score >= 70 ? "text-emerald-300" : iv.overall_score >= 50 ? "text-amber-300" : "text-rose-300"
                        )}
                      >
                        {iv.overall_score != null ? Math.round(iv.overall_score) : "—"}
                      </span>
                      <ArrowRight size={15} className="shrink-0 text-slate-600" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">Resume snapshot</h2>
            {resume && (
              <Link to="/resume" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-300 hover:text-brand-200">
                Full analysis <ArrowRight size={13} />
              </Link>
            )}
          </div>
          {!resume ? (
            <EmptyState
              icon={FileText}
              title="No resume yet"
              text="Upload your resume to unlock resume-based interviews and a readiness score."
              className="border-0 bg-transparent py-8 backdrop-blur-none"
              action={
                <Link to="/resume">
                  <Button size="sm">
                    <Upload size={15} /> Upload resume
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-5">
                <ScoreRing value={resume.quality_score} size={92} stroke={8} label="Quality" />
                <div className="flex-1 space-y-2.5">
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-slate-400">ATS compatibility</span>
                      <span className="font-semibold text-white">{Math.round(resume.ats_score)}</span>
                    </div>
                    <Bar value={resume.ats_score} tone="cyan" />
                  </div>
                  <p className="truncate text-xs text-slate-500" title={resume.filename}>
                    {resume.filename} · {fmtDateTime(resume.created_at)}
                  </p>
                </div>
              </div>
              {resume.recommended_roles?.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Best-fit roles</p>
                  <div className="flex flex-wrap gap-1.5">
                    {resume.recommended_roles.map((r) => (
                      <Badge key={r} tone="violet">{r}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {resume.missing_skills?.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Skills to add</p>
                  <div className="flex flex-wrap gap-1.5">
                    {resume.missing_skills.map((s) => (
                      <Badge key={s} tone="amber">{s}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
