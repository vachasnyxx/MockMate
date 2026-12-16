import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Lightbulb,
  Map,
  Quote,
  RefreshCw,
  Sparkles,
  Target,
} from "lucide-react";
import { Badge, Bar, Button, Card, EmptyState, PageHeader, Spinner, cn } from "../components/UI";
import api, { errMsg } from "../lib/api";
import { DIFF_TONE } from "../lib/meta";
import { fmtDateTime } from "../lib/format";

const LEVEL_TONE = {
  beginner: "rose",
  intermediate: "amber",
  advanced: "green",
};
const PRIORITY_TONE = { high: "rose", medium: "amber", low: "cyan" };
const LEVEL_LABEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

function TaskRow({ task, checked, onToggle, busy }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={busy}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition disabled:opacity-60",
        checked
          ? "border-emerald-400/20 bg-emerald-400/[0.06]"
          : "border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.05]"
      )}
    >
      {checked ? (
        <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
      ) : (
        <Circle size={18} className="shrink-0 text-slate-600" />
      )}
      <span className={cn("min-w-0 flex-1 text-sm leading-snug", checked ? "text-slate-400 line-through" : "text-slate-200")}>
        {task.title}
      </span>
      {task.minutes && (
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-500">
          <Clock size={11} /> {task.minutes}m
        </span>
      )}
    </button>
  );
}

export default function Roadmap() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState([]);
  const [busyId, setBusyId] = useState(null);

  const fetchRoadmap = async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const { data: res } = await api.get("/roadmap", { params: refresh ? { refresh: true } : {} });
      setData(res);
      setDone(res.done || []);
    } catch (err) {
      const msg = errMsg(err);
      if (refresh) toast.error(msg);
      else setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRoadmap(false);
  }, []);

  const content = data?.content;
  const totalTasks = useMemo(
    () => (content?.daily_plan || []).reduce((sum, d) => sum + (d.tasks?.length || 0), 0),
    [content]
  );
  const doneCount = useMemo(() => done.length, [done]);

  const toggleTask = async (taskId, currentlyDone) => {
    if (busyId) return;
    setBusyId(taskId);
    const prev = done;
    setDone(currentlyDone ? done.filter((d) => d !== taskId) : [...done, taskId]);
    try {
      const { data: res } = await api.patch("/roadmap/tasks", { task_id: taskId, done: !currentlyDone });
      setDone(res.done || []);
      if (!currentlyDone && totalTasks > 0 && res.done?.length === totalTasks) {
        toast.success("All roadmap tasks complete — great work!");
      }
    } catch (err) {
      setDone(prev);
      toast.error(errMsg(err));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Building your personalised roadmap…" />;

  if (error && !content) {
    return (
      <div className="animate-fade-up">
        <PageHeader title="Personalised Roadmap" subtitle="A focused plan built from your resume, interview scores and weak topics." />
        <Card className="mx-auto max-w-lg p-8 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
            <Map size={26} />
          </span>
          <h2 className="font-display text-lg font-semibold text-white">Couldn't generate your roadmap</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">{error}</p>
          <Button className="mt-5" onClick={() => fetchRoadmap(false)}>
            <RefreshCw size={15} /> Try again
          </Button>
        </Card>
      </div>
    );
  }

  if (!content) return null;

  const focusAreas = content.focus_areas || [];
  const dailyPlan = content.daily_plan || [];
  const questions = content.recommended_questions || [];

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Personalised Roadmap"
        subtitle="Built from your resume, interview performance, weak topics and repeated mistakes."
        actions={
          <Button variant="outline" size="sm" onClick={() => fetchRoadmap(true)} loading={refreshing}>
            {!refreshing && <RefreshCw size={14} />} Regenerate plan
          </Button>
        }
      />

      {content.motivation && (
        <Card className="relative mb-5 overflow-hidden border-ink bg-ink p-5 text-paper sm:p-6">
          <Quote size={64} className="absolute -right-2 -top-2 text-paper/[0.07]" />
          <div className="relative flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-paper/10 text-paper ring-1 ring-paper/15">
              <Flame size={18} strokeWidth={1.75} />
            </span>
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-paper/50">Coach's note</p>
              <p className="mt-2 max-w-3xl font-display text-[19px] font-normal leading-relaxed tracking-[-0.01em] text-paper/95 sm:text-[21px]">
                {content.motivation}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Progress summary */}
      <Card className="mb-5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Plan progress</p>
            <p className="mt-1 font-display text-lg font-bold text-white">
              {doneCount} of {totalTasks} tasks done
            </p>
          </div>
          <Badge tone={totalTasks > 0 && doneCount === totalTasks ? "green" : "violet"}>
            {totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0}% complete
          </Badge>
        </div>
        <Bar className="mt-4" value={totalTasks > 0 ? (doneCount / totalTasks) * 100 : 0} tone="violet" />
        {data.generated_at && (
          <p className="mt-2.5 text-[11px] text-slate-500">Generated {fmtDateTime(data.generated_at)}</p>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-5">
        {/* Focus areas */}
        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Target size={17} className="text-brand-300" /> Focus areas
            </h2>
            {focusAreas.length ? (
              <div className="mt-4 space-y-3">
                {focusAreas.map((f, i) => (
                  <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">{f.area}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone={PRIORITY_TONE[f.priority] || "slate"}>{f.priority} priority</Badge>
                        <Badge tone={LEVEL_TONE[f.current_level] || "slate"}>
                          {LEVEL_LABEL[f.current_level] || f.current_level}
                        </Badge>
                      </div>
                    </div>
                    {f.why && <p className="mt-2 text-xs leading-relaxed text-slate-400">{f.why}</p>}
                    {f.actions?.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {f.actions.map((a, j) => (
                          <li key={j} className="flex gap-2 text-xs leading-relaxed text-slate-300">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-aqua-400" /> {a}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No focus areas returned.</p>
            )}
          </Card>
        </div>

        {/* Daily plan + questions */}
        <div className="space-y-5 lg:col-span-3">
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <CalendarDays size={17} className="text-aqua-300" /> Daily plan
            </h2>
            <p className="mt-1 text-xs text-slate-500">Tick off each task as you complete it — your progress is saved.</p>
            {dailyPlan.length ? (
              <div className="mt-4 space-y-3.5">
                {dailyPlan.map((day, di) => {
                  const dayDone = (day.tasks || []).filter((_, ti) => done.includes(`${di}-${ti}`)).length;
                  const dayTotal = day.tasks?.length || 0;
                  const complete = dayTotal > 0 && dayDone === dayTotal;
                  return (
                    <div
                      key={di}
                      className={cn(
                        "rounded-2xl border p-4 transition",
                        complete ? "border-emerald-400/20 bg-emerald-400/[0.04]" : "border-white/[0.06] bg-white/[0.02]"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 text-sm font-semibold text-white">
                            {day.day || `Day ${di + 1}`}
                            {complete && <CheckCircle2 size={15} className="text-emerald-400" />}
                          </p>
                          {day.focus && <p className="mt-0.5 text-xs text-slate-400">{day.focus}</p>}
                        </div>
                        <Badge tone={complete ? "green" : "slate"}>
                          {dayDone}/{dayTotal} done
                        </Badge>
                      </div>
                      <div className="mt-3 space-y-2">
                        {(day.tasks || []).map((task, ti) => {
                          const tid = `${di}-${ti}`;
                          return (
                            <TaskRow
                              key={tid}
                              task={task}
                              checked={done.includes(tid)}
                              busy={busyId === tid}
                              onToggle={() => toggleTask(tid, done.includes(tid))}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No daily plan returned. Try regenerating.</p>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Lightbulb size={17} className="text-amber-300" /> Practice these questions
            </h2>
            <p className="mt-1 text-xs text-slate-500">Targeted questions chosen by the AI to close your specific gaps.</p>
            {questions.length ? (
              <ol className="mt-4 space-y-2.5">
                {questions.map((q, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-3"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-500/15 text-[11px] font-bold text-brand-300">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-relaxed text-slate-200">{q.question}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <Badge tone="slate">{q.topic}</Badge>
                        <Badge tone={DIFF_TONE[q.difficulty] || "slate"}>{q.difficulty}</Badge>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No recommended questions returned.</p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link to="/interview">
                <Button size="sm">
                  <Sparkles size={14} /> Practice in a mock interview
                </Button>
              </Link>
              <Link to="/questions" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-300 hover:text-brand-200">
                <BookOpen size={13} /> Browse question bank <ArrowRight size={13} />
              </Link>
            </div>
          </Card>
        </div>
      </div>

      {focusAreas.length === 0 && dailyPlan.length === 0 && (
        <div className="mt-5">
          <EmptyState
            icon={Map}
            title="Your plan looks empty"
            text="Try regenerating the roadmap. If the problem continues, analyze your resume and take one interview first for richer inputs."
            action={
              <Button size="sm" onClick={() => fetchRoadmap(true)} loading={refreshing}>
                <RefreshCw size={14} /> Regenerate
              </Button>
            }
          />
        </div>
      )}
    </div>
  );
}
