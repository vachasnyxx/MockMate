import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wand2,
  XCircle,
} from "lucide-react";
import { Badge, Bar, Button, Card, PageHeader, ScoreRing, Spinner, cn } from "../components/UI";
import api, { errMsg } from "../lib/api";
import { DIFF_TONE, modeMeta } from "../lib/meta";
import { fmtDateTime } from "../lib/format";

const VERIFY_META = {
  verified: { label: "Verified", tone: "green", icon: CheckCircle2 },
  needs_improvement: { label: "Needs improvement", tone: "amber", icon: AlertTriangle },
  not_assessed: { label: "Not assessed", tone: "slate", icon: Target },
};

function Metric({ label, value, tone }) {
  return (
    <div>
      <div className="mb-1.5 flex items-end justify-between">
        <span className="text-xs text-slate-400">{label}</span>
        <span className="font-display text-lg font-bold leading-none text-white">{value != null ? Math.round(value) : "—"}</span>
      </div>
      <Bar value={value || 0} tone={tone} />
    </div>
  );
}

function TurnReview({ ivId, turn, index, improved, onImproved }) {
  const [open, setOpen] = useState(index === 0);
  const [improving, setImproving] = useState(false);
  const [imp, setImp] = useState(improved || null);
  const ev = turn.evaluation || null;

  const getImprovement = async (e) => {
    e.stopPropagation();
    if (imp || improving) return;
    setImproving(true);
    try {
      const { data } = await api.post(`/interviews/${ivId}/turns/${turn.id}/improve`);
      setImp(data.improvement);
      onImproved(turn.id, data.improvement);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setImproving(false);
    }
  };

  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition hover:bg-white/[0.03] sm:px-5"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-xs font-bold text-brand-300">
          {turn.index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <p className={cn("text-sm font-medium text-slate-100", !open && "line-clamp-1")}>{turn.question}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {turn.topic && <Badge tone="slate">{turn.topic}</Badge>}
            {turn.difficulty && <Badge tone={DIFF_TONE[turn.difficulty] || "slate"}>{turn.difficulty}</Badge>}
          </div>
        </div>
        {ev && (
          <span
            className={cn(
              "font-display text-lg font-bold",
              ev.overall >= 70 ? "text-emerald-300" : ev.overall >= 50 ? "text-amber-300" : "text-rose-300"
            )}
          >
            {Math.round(ev.overall)}
          </span>
        )}
        <ChevronDown size={17} className={cn("shrink-0 text-slate-500 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="border-t border-white/[0.06] px-4 pb-5 pt-4 sm:px-5">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Your answer</p>
          <div className="whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5 text-sm leading-relaxed text-slate-300">
            {turn.answer || <span className="italic text-slate-500">No answer was submitted.</span>}
          </div>

          {ev && (
            <>
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  ["Relevance", ev.relevance],
                  ["Technical accuracy", ev.technical_accuracy],
                  ["Clarity", ev.clarity],
                  ["Confidence", ev.confidence],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-xl bg-white/[0.04] px-3 py-2.5">
                    <p className="font-display text-base font-bold leading-none text-white">{Math.round(val)}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{label}</p>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-300">{ev.feedback}</p>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {ev.improvements?.length > 0 && (
                  <div className="rounded-xl border border-amber-400/15 bg-amber-400/[0.05] p-3.5">
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                      <Lightbulb size={13} /> How to improve
                    </p>
                    <ul className="space-y-1.5">
                      {ev.improvements.map((s, i) => (
                        <li key={i} className="text-xs leading-relaxed text-slate-300">• {s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {ev.missing_points?.length > 0 && (
                  <div className="rounded-xl border border-rose-400/15 bg-rose-400/[0.05] p-3.5">
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                      <AlertTriangle size={13} /> Missing points
                    </p>
                    <ul className="space-y-1.5">
                      {ev.missing_points.map((s, i) => (
                        <li key={i} className="text-xs leading-relaxed text-slate-300">• {s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}

          {turn.answer?.trim() && (
            <div className="mt-5">
              {!imp ? (
                <Button variant="soft" size="sm" onClick={getImprovement} loading={improving}>
                  {!improving && <Wand2 size={14} />} Improve my answer
                </Button>
              ) : (
                <div className="animate-fade-up">
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-brand-300">
                    <Wand2 size={14} /> Answer Improvement Simulator
                  </p>
                  <div className="grid gap-3 lg:grid-cols-2">
                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Your answer</p>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{turn.answer}</p>
                    </div>
                    <div className="rounded-xl border border-brand-400/30 bg-gradient-to-br from-brand-500/[0.12] to-aqua-400/[0.06] p-4">
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-300">AI-improved answer</p>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-100">{imp.improved_answer}</p>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {imp.what_changed?.length > 0 && (
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                        <p className="mb-1.5 text-xs font-semibold text-white">What changed</p>
                        <ul className="space-y-1.5">
                          {imp.what_changed.map((s, i) => (
                            <li key={i} className="flex gap-2 text-xs leading-relaxed text-slate-400">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-aqua-400" /> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {imp.tips?.length > 0 && (
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                        <p className="mb-1.5 text-xs font-semibold text-white">Delivery tips</p>
                        <ul className="space-y-1.5">
                          {imp.tips.map((s, i) => (
                            <li key={i} className="flex gap-2 text-xs leading-relaxed text-slate-400">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" /> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export default function Report() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [improvements, setImprovements] = useState({});
  const firstLoad = useRef(true);

  useEffect(() => {
    if (!firstLoad.current) return;
    firstLoad.current = false;
    api
      .get(`/interviews/${id}`)
      .then((res) => {
        setData(res.data);
        const map = {};
        (res.data.turns || []).forEach((t) => {
          if (t.improved) map[t.id] = t.improved;
        });
        setImprovements(map);
      })
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner label="Loading your report…" />;
  if (error || !data) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <p className="font-display text-lg font-semibold text-white">Couldn't load this report</p>
        <p className="mt-2 text-sm text-slate-400">{error || "Something went wrong."}</p>
        <Link to="/progress" className="mt-5 inline-block">
          <Button size="sm">Back to progress</Button>
        </Link>
      </Card>
    );
  }

  const report = data.report;
  if (data.status !== "completed" || !report) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
          <AlertTriangle size={26} />
        </span>
        <p className="font-display text-lg font-semibold text-white">This interview isn't finished yet</p>
        <p className="mt-2 text-sm text-slate-400">Complete at least one answer and end the interview to generate your report.</p>
        <div className="mt-5 flex justify-center gap-2">
          {data.status === "active" && (
            <Link to={`/interview/${id}`}>
              <Button size="sm">Continue interview</Button>
            </Link>
          )}
          <Link to="/interview">
            <Button size="sm" variant="outline">
              New interview
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  const meta = modeMeta(data.mode);
  const av = report.averages || {};
  const answeredTurns = (data.turns || []).filter((t) => t.answered);
  const verification = report.skill_verification || [];

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Interview Report"
        subtitle={`${meta.label} · ${data.difficulty} · ${fmtDateTime(data.completed_at)}`}
        actions={
          <>
            <Link to="/interview">
              <Button variant="outline" size="sm">
                <ArrowLeft size={14} /> Practice again
              </Button>
            </Link>
            <Link to="/roadmap">
              <Button size="sm">
                <Target size={14} /> My roadmap
              </Button>
            </Link>
          </>
        }
      />

      {/* Hero */}
      <Card className="p-6">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-center">
          <div className="flex shrink-0 items-center justify-center gap-7">
            <ScoreRing value={report.overall_score} size={150} stroke={11} label="Interview Score" />
            <div className="text-center">
              <ScoreRing value={report.readiness?.score} size={116} stroke={9} label={report.readiness?.label || "Readiness"} />
              <p className="mt-2 text-[11px] uppercase tracking-wider text-slate-500">Readiness</p>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="violet">{meta.label}</Badge>
              <Badge tone={DIFF_TONE[data.difficulty] || "slate"}>{data.difficulty}</Badge>
              <Badge tone="slate">
                {report.answered_count}/{report.total_questions} answered
              </Badge>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">{report.summary}</p>
            {report.overall_comment && (
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                <span className="font-semibold text-brand-300">Coach's note: </span>
                {report.overall_comment}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Breakdown */}
      <Card className="mt-5 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <TrendingUp size={17} className="text-aqua-300" /> Score breakdown
          </h2>
          <p className="text-[11px] text-slate-500">
            Confidence blends AI judgement with speech patterns (pace, filler words, hedging).
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Relevance" value={av.relevance} tone="violet" />
          <Metric label="Technical accuracy" value={av.technical_accuracy} tone="cyan" />
          <Metric label="Communication & clarity" value={av.clarity} tone="green" />
          <Metric label="Confidence" value={av.confidence} tone="amber" />
        </div>
      </Card>

      {/* Strengths & weaknesses */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <CheckCircle2 size={17} className="text-emerald-400" /> Strengths
          </h2>
          {report.strengths?.length ? (
            <ul className="mt-3.5 space-y-2.5">
              {report.strengths.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" /> {s}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No strengths recorded.</p>
          )}
        </Card>
        <Card className="p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <XCircle size={17} className="text-rose-400" /> Weaknesses to fix
          </h2>
          {report.weaknesses?.length ? (
            <ul className="mt-3.5 space-y-2.5">
              {report.weaknesses.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" /> {s}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No weaknesses recorded.</p>
          )}
        </Card>
      </div>

      {/* Topics + next steps */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-base font-semibold text-white">Weak topics</h2>
          {report.weak_topics?.length ? (
            <div className="mt-3.5 flex flex-wrap gap-2">
              {report.weak_topics.map((t) => (
                <Badge key={t} tone="amber">
                  {t}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No weak topics — great job!</p>
          )}
          {report.repeated_mistakes?.length > 0 && (
            <>
              <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Repeated patterns</h3>
              <ul className="mt-2 space-y-1.5">
                {report.repeated_mistakes.map((m, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-400">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-400" /> {m}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
        <Card className="p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <Award size={17} className="text-brand-300" /> Recommended next steps
          </h2>
          {report.recommended_next?.length ? (
            <ol className="mt-3.5 space-y-2.5">
              {report.recommended_next.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand-500/15 text-[10px] font-bold text-brand-300">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-slate-500">Keep practising with a new mock interview.</p>
          )}
          <Link
            to="/roadmap"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-300 hover:text-brand-200"
          >
            Turn this into a 5-day plan <ArrowRight size={13} />
          </Link>
        </Card>
      </div>

      {/* Skill verification */}
      {verification.length > 0 && (
        <Card className="mt-5 p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <ShieldCheck size={17} className="text-aqua-300" /> Resume claim verification
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            How well you demonstrated each skill you listed on your resume during this interview. This reflects proficiency
            shown today only — it is not an accusation, just evidence for what to practise next.
          </p>
          <div className="mt-4 space-y-2.5">
            {verification.map((v, i) => {
              const vm = VERIFY_META[v.status] || VERIFY_META.not_assessed;
              return (
                <div
                  key={i}
                  className="flex flex-col gap-2 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5 sm:flex-row sm:items-start sm:gap-4"
                >
                  <div className="flex w-44 shrink-0 items-center gap-2">
                    <Badge tone={vm.tone}>
                      <vm.icon size={11} /> {vm.label}
                    </Badge>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white">{v.skill}</p>
                    {v.evidence && <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{v.evidence}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Answer review */}
      <div className="mt-8">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
          <Sparkles size={19} className="text-brand-300" /> Question-by-question review
        </h2>
        <p className="mt-1.5 text-sm text-slate-400">
          Open each question to see your answer, scores and feedback — then upgrade it with the Answer Improvement Simulator.
        </p>
        <div className="mt-4 space-y-3">
          {answeredTurns.map((t, i) => (
            <TurnReview
              key={t.id}
              ivId={data.id}
              turn={t}
              index={i}
              improved={improvements[t.id]}
              onImproved={(tid, imp) => setImprovements((prev) => ({ ...prev, [tid]: imp }))}
            />
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/interview">
          <Button size="lg">
            <Target size={17} /> Take another interview
          </Button>
        </Link>
        <Link to="/progress">
          <Button variant="outline" size="lg">
            <TrendingUp size={17} /> Track progress
          </Button>
        </Link>
      </div>
    </div>
  );
}
