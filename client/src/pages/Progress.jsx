import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Chart as ChartJS,
  CategoryScale,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  CheckCircle2,
  Gauge,
  Mic,
  Minus,
  RefreshCw,
  Repeat,
  TrendingUp,
} from "lucide-react";
import { Badge, Bar, Button, Card, EmptyState, PageHeader, ScoreRing, Spinner, cn } from "../components/UI";
import api, { errMsg } from "../lib/api";
import { DIFF_TONE, modeMeta } from "../lib/meta";
import { fmtDate } from "../lib/format";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: "index", intersect: false },
  plugins: {
    legend: {
      position: "top",
      align: "end",
      labels: { color: "#3a3933", usePointStyle: true, pointStyle: "circle", boxWidth: 6, boxHeight: 6, padding: 18, font: { size: 11, family: "IBM Plex Mono" } },
    },
    tooltip: {
      backgroundColor: "#161614",
      borderColor: "rgba(241,239,232,0.14)",
      borderWidth: 1,
      titleColor: "#f1efe8",
      bodyColor: "rgba(241,239,232,0.8)",
      padding: 10,
      cornerRadius: 8,
      titleFont: { family: "IBM Plex Mono", size: 11 },
      bodyFont: { family: "Inter Tight", size: 12 },
    },
  },
  scales: {
    x: { grid: { color: "rgba(22,22,20,0.05)" }, ticks: { color: "#69665c", font: { size: 11, family: "IBM Plex Mono" } } },
    y: {
      min: 0,
      max: 100,
      grid: { color: "rgba(22,22,20,0.09)" },
      ticks: { color: "#69665c", font: { size: 11, family: "IBM Plex Mono" }, stepSize: 20 },
    },
  },
};

function ChartCard({ history }) {
  const labels = history.map((h, i) => `#${i + 1}`);
  const data = {
    labels,
    datasets: [
      {
        label: "Interview score",
        data: history.map((h) => h.score),
        borderColor: "#161614",
        backgroundColor: "rgba(22,22,20,0.07)",
        pointBackgroundColor: "#161614",
        pointBorderColor: "#f1efe8",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
        tension: 0.35,
        fill: true,
      },
      {
        label: "Readiness score",
        data: history.map((h) => h.readiness),
        borderColor: "#8f6214",
        backgroundColor: "rgba(143,98,20,0.06)",
        pointBackgroundColor: "#8f6214",
        pointBorderColor: "#f1efe8",
        pointBorderWidth: 2,
        pointRadius: 3.5,
        pointHoverRadius: 6,
        borderWidth: 1.5,
        borderDash: [5, 4],
        tension: 0.35,
        fill: false,
        spanGaps: true,
      },
    ],
  };
  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
          <BarChart3 size={17} className="text-brand-300" /> Score trend
        </h2>
        <p className="text-[11px] text-slate-500">Oldest → newest · out of 100</p>
      </div>
      <div className="h-[270px]">
        <Line data={data} options={CHART_OPTIONS} />
      </div>
    </Card>
  );
}

function DeltaBadge({ value, suffix = "" }) {
  if (value == null) return null;
  const positive = value > 0;
  const negative = value < 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
        positive && "bg-emerald-400/10 text-emerald-300",
        negative && "bg-rose-400/10 text-rose-300",
        !positive && !negative && "bg-white/[0.06] text-slate-400"
      )}
    >
      {positive ? <ArrowUpRight size={12} /> : negative ? <ArrowDownRight size={12} /> : <Minus size={12} />}
      {positive ? "+" : ""}
      {value}
      {suffix}
    </span>
  );
}

function Comparison({ comparison }) {
  const { last, prev, improvement_pct, topics, new_topics, dropped_topics } = comparison;
  return (
    <Card className="p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
          <TrendingUp size={17} className="text-aqua-300" /> Last interview vs previous
        </h2>
        <Badge tone={improvement_pct >= 0 ? "green" : "rose"}>
          {improvement_pct >= 0 ? "+" : ""}
          {improvement_pct}% overall change
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Previous</p>
          <div className="mt-1.5 flex items-end justify-between gap-2">
            <p className="font-display text-3xl font-extrabold leading-none text-slate-200">{Math.round(prev.score)}</p>
            <p className="text-right text-xs text-slate-500">
              {prev.mode_label}
              <br />
              {fmtDate(prev.date)}
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-brand-400/25 bg-gradient-to-br from-brand-500/[0.14] to-aqua-400/[0.06] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-300">Latest</p>
          <div className="mt-1.5 flex items-end justify-between gap-2">
            <p className="font-display text-3xl font-extrabold leading-none text-white">{Math.round(last.score)}</p>
            <p className="text-right text-xs text-slate-400">
              {last.mode_label}
              <br />
              {fmtDate(last.date)}
            </p>
          </div>
        </div>
      </div>

      {topics.length > 0 && (
        <div className="mt-5">
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Topic-by-topic change</p>
          <div className="space-y-2">
            {topics.map((t) => (
              <div
                key={t.topic}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-2.5"
              >
                <span className="min-w-0 truncate text-sm font-medium text-slate-200">{t.topic}</span>
                <div className="flex shrink-0 items-center gap-2.5 text-xs">
                  <span className="text-slate-500">{Math.round(t.prev)} →</span>
                  <span className="font-display text-sm font-bold text-white">{Math.round(t.last)}</span>
                  <DeltaBadge value={Math.round(t.delta)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(new_topics.length > 0 || dropped_topics.length > 0) && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {new_topics.length > 0 && (
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">New topics covered</p>
              <div className="flex flex-wrap gap-1.5">
                {new_topics.map((t) => (
                  <Badge key={t} tone="cyan">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {dropped_topics.length > 0 && (
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Not covered this time</p>
              <div className="flex flex-wrap gap-1.5">
                {dropped_topics.map((t) => (
                  <Badge key={t} tone="slate">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export default function Progress() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);

  const load = async (quiet = false) => {
    if (quiet) setReloading(true);
    try {
      const res = await api.get("/progress");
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

  if (loading) return <Spinner label="Loading your progress…" />;
  if (!data) return null;

  if (data.empty) {
    return (
      <div className="animate-fade-up">
        <PageHeader
          title="Progress & Comparison"
          subtitle="Complete mock interviews to unlock trends, topic-by-topic comparisons and repeated-mistake tracking."
        />
        <Card className="flex flex-col items-center gap-6 p-8 sm:flex-row">
          <ScoreRing value={data.readiness?.score} size={128} stroke={10} label={data.readiness?.label || "Readiness"} />
          <div className="flex-1 text-center sm:text-left">
            <h2 className="font-display text-xl font-bold text-white">No completed interviews yet</h2>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-slate-400">
              Your readiness score currently comes from your resume quality only. Take your first mock interview and this page
              will fill up with a score trend, last-vs-previous comparisons and recurring weak areas.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              <Link to="/interview">
                <Button>
                  <Mic size={15} /> Start mock interview
                </Button>
              </Link>
              <Link to="/resume">
                <Button variant="outline">Analyze resume</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const { readiness, stats, history, interviews, comparison, recurring_weak_topics, repeated_mistakes } = data;

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Progress & Comparison"
        subtitle="See how your readiness and topic scores are trending across every interview you complete."
        actions={
          <Button variant="outline" size="sm" onClick={() => load(true)} loading={reloading}>
            {!reloading && <RefreshCw size={14} />} Refresh
          </Button>
        }
      />

      {/* Readiness + stats */}
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="flex flex-col items-center gap-5 p-6 sm:flex-row lg:col-span-2">
          <ScoreRing value={readiness.score} size={136} stroke={10} label={readiness.label} />
          <div className="text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Current readiness</p>
            <p className="mt-1 font-display text-lg font-bold text-white">{readiness.label}</p>
            {readiness.delta != null && (
              <div className="mt-2 flex justify-center sm:justify-start">
                <DeltaBadge value={readiness.delta} suffix=" vs previous" />
              </div>
            )}
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              60% recent interview average + 40% resume quality.
            </p>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-4 lg:col-span-3">
          {[
            { icon: Mic, label: "Interviews completed", value: stats.interviews, tone: "violet" },
            { icon: Gauge, label: "Average score", value: stats.avg_score, tone: "cyan" },
            { icon: Award, label: "Best score", value: stats.best_score, tone: "green" },
            { icon: TrendingUp, label: "First interview score", value: stats.first_score, tone: "amber" },
          ].map((s) => (
            <Card key={s.label} className="flex items-center gap-3.5 p-4">
              <span
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1",
                  s.tone === "violet" && "bg-brand-500/15 text-brand-300 ring-brand-400/20",
                  s.tone === "cyan" && "bg-aqua-400/10 text-aqua-300 ring-aqua-400/20",
                  s.tone === "green" && "bg-emerald-400/10 text-emerald-300 ring-emerald-400/20",
                  s.tone === "amber" && "bg-amber-400/10 text-amber-300 ring-amber-400/20"
                )}
              >
                <s.icon size={19} />
              </span>
              <div className="min-w-0">
                <p className="font-display text-2xl font-bold leading-none text-white">{s.value ?? "—"}</p>
                <p className="mt-1 truncate text-xs text-slate-500">{s.label}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="mt-5">
        <ChartCard history={history} />
      </div>

      {/* Comparison */}
      {comparison && (
        <div className="mt-5">
          <Comparison comparison={comparison} />
        </div>
      )}

      {/* Weak topics + repeated mistakes */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <Repeat size={17} className="text-amber-300" /> Recurring weak topics
          </h2>
          <p className="mt-1 text-xs text-slate-500">Topics where you scored below 60 in two or more interviews.</p>
          {recurring_weak_topics.length ? (
            <div className="mt-4 space-y-2.5">
              {recurring_weak_topics.map((t) => (
                <div key={t.topic} className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium text-slate-200">{t.topic}</span>
                  <Badge tone={t.count >= 3 ? "rose" : "amber"}>
                    weak in {t.count} interviews
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No topic has been weak more than once yet — keep it up, or your history is still short.
            </p>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <AlertTriangle size={17} className="text-rose-300" /> Repeated mistakes
          </h2>
          <p className="mt-1 text-xs text-slate-500">Patterns flagged across your recent interviews.</p>
          {repeated_mistakes.length ? (
            <ul className="mt-4 space-y-2.5">
              {repeated_mistakes.map((m, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" /> {m}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No repeated mistakes detected yet.</p>
          )}
          <Link
            to="/roadmap"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-300 hover:text-brand-200"
          >
            Fix these with your roadmap <ArrowRight size={13} />
          </Link>
        </Card>
      </div>

      {/* History */}
      <Card className="mt-5 p-5">
        <h2 className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-white">
          <CheckCircle2 size={17} className="text-emerald-400" /> Interview history
        </h2>
        <div className="space-y-2.5">
          {interviews.map((iv) => {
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
                      <span>{fmtDate(iv.completed_at)}</span>
                      {iv.difficulty && (
                        <>
                          <span>·</span>
                          <span>{iv.difficulty}</span>
                        </>
                      )}
                      <span>·</span>
                      <span>{iv.answered_count} Qs</span>
                      {iv.readiness_after != null && (
                        <>
                          <span>·</span>
                          <span>readiness {Math.round(iv.readiness_after)}</span>
                        </>
                      )}
                    </div>
                    {iv.weak_topics?.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {iv.weak_topics.slice(0, 3).map((w) => (
                          <Badge key={w} tone="amber">
                            {w}
                          </Badge>
                        ))}
                      </div>
                    )}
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
      </Card>

      {history.length < 2 && (
        <div className="mt-5">
          <EmptyState
            icon={BarChart3}
            title="Take one more interview to unlock comparison"
            text="Last-vs-previous topic deltas appear once you have at least two completed interviews."
            action={
              <Link to="/interview">
                <Button size="sm">
                  <Mic size={15} /> Start another interview
                </Button>
              </Link>
            }
          />
        </div>
      )}
    </div>
  );
}
