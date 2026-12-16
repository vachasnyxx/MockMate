import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileText,
  GraduationCap,
  Lightbulb,
  RefreshCw,
  Sparkles,
  Upload,
  XCircle,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, PageHeader, ScoreRing, Spinner, cn } from "../components/UI";
import api, { errMsg } from "../lib/api";
import { fmtDateTime } from "../lib/format";

function UploadZone({ onFile, busy }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        onFile(e.dataTransfer.files?.[0]);
      }}
      onClick={() => !busy && inputRef.current?.click()}
      className={cn(
        "card flex cursor-pointer flex-col items-center justify-center px-6 py-14 text-center transition-all",
        drag ? "border-brand-400/60 bg-brand-500/[0.08]" : "hover:border-white/20 hover:bg-white/[0.05]",
        busy && "pointer-events-none opacity-60"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx"
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/25">
        <Upload size={28} />
      </div>
      <h3 className="font-display text-lg font-semibold text-white">Drop your resume here, or click to browse</h3>
      <p className="mt-1.5 text-sm text-slate-400">PDF or DOCX · up to 5 MB · text-based (not a scanned image)</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Badge tone="violet">Quality score</Badge>
        <Badge tone="cyan">ATS check</Badge>
        <Badge tone="amber">Missing skills</Badge>
        <Badge tone="green">Weak sections</Badge>
      </div>
    </div>
  );
}

function AnalysisView({ data, onReanalyze }) {
  const a = data.analysis;
  const tone = a.quality_score >= 70 ? "green" : a.quality_score >= 50 ? "amber" : "rose";
  return (
    <div className="space-y-5">
      {/* Overview */}
      <Card className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center">
        <div className="flex shrink-0 items-center justify-center gap-6">
          <ScoreRing value={a.quality_score} size={126} stroke={10} label="Quality Score" />
          <ScoreRing value={a.ats_score} size={126} stroke={10} label="ATS Score" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <FileText size={15} className="text-brand-300" />
            <span className="text-xs text-slate-500">
              {data.filename} · analyzed {fmtDateTime(data.created_at)}
            </span>
          </div>
          <h2 className="mt-2 font-display text-xl font-bold text-white">{a.name || "Resume overview"}</h2>
          {a.summary && <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{a.summary}</p>}
          {a.recommended_roles?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {a.recommended_roles.map((r) => (
                <Badge key={r} tone="violet">
                  <Briefcase size={11} /> {r}
                </Badge>
              ))}
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-start gap-2 sm:flex-row lg:flex-col">
          <Button variant="outline" size="sm" onClick={onReanalyze}>
            <RefreshCw size={14} /> Analyze another
          </Button>
          <Link to="/interview">
            <Button size="sm">
              Practice with this resume <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Strengths */}
        <Card className="p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <CheckCircle2 size={17} className="text-emerald-400" /> What's working
          </h3>
          {a.strengths?.length ? (
            <ul className="mt-4 space-y-2.5">
              {a.strengths.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" /> {s}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No strengths returned.</p>
          )}
        </Card>

        {/* Weak sections */}
        <Card className="p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <Lightbulb size={17} className="text-amber-300" /> Weak sections to fix
          </h3>
          {a.weak_sections?.length ? (
            <div className="mt-4 space-y-3">
              {a.weak_sections.map((w, i) => (
                <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5">
                  <Badge tone="amber">{w.section}</Badge>
                  <p className="mt-2 text-sm text-slate-300">{w.issue}</p>
                  {w.suggestion && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      <span className="font-semibold text-emerald-300">Fix: </span>
                      {w.suggestion}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No weak sections detected.</p>
          )}
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Missing skills */}
        <Card className="p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <Sparkles size={17} className="text-brand-300" /> Missing skills & keywords
          </h3>
          {a.missing_skills?.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {a.missing_skills.map((s) => (
                <Badge key={s} tone="amber">
                  + {s}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No obvious skill gaps found.</p>
          )}
        </Card>

        {/* ATS issues */}
        <Card className="p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <AlertTriangle size={17} className="text-rose-300" /> ATS compatibility issues
          </h3>
          {a.ats_issues?.length ? (
            <ul className="mt-4 space-y-2.5">
              {a.ats_issues.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" /> {s}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">Your resume is ATS-friendly.</p>
          )}
        </Card>
      </div>

      {/* Extracted profile */}
      <Card className="p-5">
        <h3 className="font-display text-base font-semibold text-white">Extracted profile</h3>

        {a.skills?.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {a.skills.map((s) => (
                <Badge key={s} tone="violet">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {a.projects?.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Projects</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {a.projects.map((p, i) => (
                <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                  <p className="text-sm font-semibold text-white">{p.title}</p>
                  {p.description && <p className="mt-1 text-xs leading-relaxed text-slate-400">{p.description}</p>}
                  {p.technologies?.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {p.technologies.map((t) => (
                        <Badge key={t} tone="slate">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {a.education?.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <GraduationCap size={13} /> Education
              </p>
              <ul className="space-y-2">
                {a.education.map((e, i) => (
                  <li key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-2.5 text-sm">
                    <p className="font-medium text-slate-200">{e.degree || "Degree"}</p>
                    <p className="text-xs text-slate-500">
                      {[e.institution, e.year].filter(Boolean).join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {a.experience?.length > 0 && (
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Experience</p>
              <ul className="space-y-2">
                {a.experience.map((e, i) => (
                  <li key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-2.5 text-sm">
                    <p className="font-medium text-slate-200">
                      {[e.role, e.company].filter(Boolean).join(" · ")}
                    </p>
                    {e.duration && <p className="text-xs text-slate-500">{e.duration}</p>}
                    {e.highlights?.length > 0 && (
                      <ul className="mt-1.5 space-y-1">
                        {e.highlights.map((h, j) => (
                          <li key={j} className="text-xs leading-relaxed text-slate-400">
                            • {h}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>

      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        <span className={`h-1.5 w-1.5 rounded-full ${tone === "green" ? "bg-emerald-400" : tone === "amber" ? "bg-amber-400" : "bg-rose-400"}`} />
        Scores combine resume structure, ATS heuristics and an AI review. Always double-check suggestions before editing.
      </p>
    </div>
  );
}

function JDMatchTab({ hasResume, onNeedResume }) {
  const [jd, setJd] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  if (!hasResume) {
    return (
      <EmptyState
        icon={FileText}
        title="Analyze your resume first"
        text="We compare your analyzed resume profile against the job description. Upload your resume in the Analyzer tab to get started."
        action={
          <Button size="sm" onClick={onNeedResume}>
            Go to Resume Analyzer
          </Button>
        }
      />
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (jd.trim().length < 30) return toast.error("Paste the full job description (at least a few lines).");
    setLoading(true);
    try {
      const { data } = await api.post("/resume/jd-match", { job_description: jd, role });
      setResult(data.result);
      toast.success("Match analysis ready!");
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <form onSubmit={submit}>
          <label className="label">Job description</label>
          <textarea
            className="input min-h-[170px] resize-y leading-relaxed"
            placeholder="Paste the job description here — responsibilities, required skills, preferred qualifications…"
            value={jd}
            onChange={(e) => setJd(e.target.value)}
          />
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="label">Role title (optional)</label>
              <input
                className="input"
                placeholder="e.g. Python Developer Intern"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>
            <Button type="submit" loading={loading} className="sm:w-auto">
              {!loading && <Sparkles size={15} />} Match my resume
            </Button>
          </div>
        </form>
      </Card>

      {loading && <Spinner label="Comparing your resume with the job description…" />}

      {result && !loading && (
        <Card className="animate-fade-up p-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex shrink-0 justify-center">
              <ScoreRing value={result.match_score} size={140} stroke={11} label="Match Score" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Role fit</p>
              <h3 className="mt-1 font-display text-xl font-bold text-white">{result.role}</h3>
              {result.suitability && <p className="mt-2 text-sm leading-relaxed text-slate-400">{result.suitability}</p>}
            </div>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div>
              <p className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
                <CheckCircle2 size={15} /> Matched keywords ({result.matched_keywords.length})
              </p>
              {result.matched_keywords.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.matched_keywords.map((k) => (
                    <Badge key={k} tone="green">
                      {k}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No matched keywords found.</p>
              )}
            </div>
            <div>
              <p className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold text-rose-300">
                <XCircle size={15} /> Missing keywords ({result.missing_keywords.length})
              </p>
              {result.missing_keywords.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.missing_keywords.map((k) => (
                    <Badge key={k} tone="rose">
                      {k}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No missing keywords — great coverage!</p>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {result.strengths_for_role?.length > 0 && (
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                <p className="mb-2.5 text-sm font-semibold text-white">Why you're a fit</p>
                <ul className="space-y-2">
                  {result.strengths_for_role.map((s, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua-400" /> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.learning_topics?.length > 0 && (
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                <p className="mb-2.5 text-sm font-semibold text-white">Learn next to close the gap</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.learning_topics.map((t) => (
                    <Badge key={t} tone="amber">
                      {t}
                    </Badge>
                  ))}
                </div>
                <Link to="/roadmap" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-300 hover:text-brand-200">
                  Build these into my roadmap <ArrowRight size={13} />
                </Link>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

export default function Resume() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "jd" ? "jd" : "analyzer";
  const setTab = (t) => setParams(t === "jd" ? { tab: "jd" } : {}, { replace: true });

  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [showUploader, setShowUploader] = useState(false);

  useEffect(() => {
    api
      .get("/resume/latest")
      .then((res) => setLatest(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleFile = async (file) => {
    if (!file) return;
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!["pdf", "docx"].includes(ext)) return toast.error("Please upload a PDF or DOCX file.");
    if (file.size > 5 * 1024 * 1024) return toast.error("File is too large. Maximum size is 5 MB.");
    const fd = new FormData();
    fd.append("file", file);
    setAnalyzing(true);
    try {
      const { data } = await api.post("/resume/analyze", fd);
      setLatest(data);
      setShowUploader(false);
      toast.success("Resume analyzed!");
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setAnalyzing(false);
    }
  };

  const hasResume = !!latest?.analysis;

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Resume Analyzer"
        subtitle="Upload your resume for a quality score, ATS check and skill-gap report — then match it against any job description."
      />

      <div className="mb-6 inline-flex rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
        {[
          { id: "analyzer", label: "Analyzer", icon: FileText },
          { id: "jd", label: "JD Matcher", icon: Briefcase },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition",
              tab === t.id ? "bg-gradient-to-r from-brand-500 to-aqua-400 text-ink-950 shadow" : "text-slate-400 hover:text-white"
            )}
          >
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      {tab === "jd" ? (
        <JDMatchTab hasResume={hasResume} onNeedResume={() => setTab("analyzer")} />
      ) : loading ? (
        <Spinner label="Loading your resume…" />
      ) : analyzing ? (
        <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="relative mb-5 flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-brand-500/20" />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/20 text-brand-300">
              <Sparkles size={26} className="animate-pulse" />
            </span>
          </div>
          <h3 className="font-display text-lg font-semibold text-white">Analyzing your resume…</h3>
          <p className="mt-1.5 max-w-md text-sm text-slate-400">
            Reading sections, running ATS checks and scoring your resume. This usually takes 10–20 seconds.
          </p>
        </Card>
      ) : !hasResume || showUploader ? (
        <div className="space-y-4">
          <UploadZone onFile={handleFile} busy={analyzing} />
          {hasResume && showUploader && (
            <div className="text-center">
              <Button variant="ghost" size="sm" onClick={() => setShowUploader(false)}>
                Cancel
              </Button>
            </div>
          )}
        </div>
      ) : (
        <AnalysisView data={latest} onReanalyze={() => setShowUploader(true)} />
      )}
    </div>
  );
}
