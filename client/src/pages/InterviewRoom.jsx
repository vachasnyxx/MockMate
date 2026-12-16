import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  Send,
  Sparkles,
  Square,
  Timer,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Badge, Bar, Button, Card, Spinner, cn } from "../components/UI";
import api, { errMsg } from "../lib/api";
import { DIFF_TONE, modeMeta } from "../lib/meta";
import { fmtClock } from "../lib/format";
import { speak, stopSpeaking } from "../lib/speech";
import { useSpeechToText } from "../lib/useSpeechToText";

function overallClass(v) {
  if (v >= 70) return "text-emerald-300";
  if (v >= 50) return "text-amber-300";
  return "text-rose-300";
}

function EvalCard({ ev }) {
  const items = [
    ["Relevance", ev.relevance],
    ["Accuracy", ev.technical_accuracy],
    ["Clarity", ev.clarity],
    ["Confidence", ev.confidence],
  ];
  return (
    <div className="flex sm:ml-11">
      <div className="w-full rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-300">
            <Sparkles size={13} /> AI Evaluation
          </span>
          <span className={cn("font-display text-sm font-bold", overallClass(ev.overall))}>
            Overall {Math.round(ev.overall)}/100
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {items.map(([label, val]) => (
            <div key={label} className="rounded-xl bg-white/[0.04] px-3 py-2">
              <p className="font-display text-base font-bold leading-none text-white">{Math.round(val)}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">{ev.feedback}</p>
        {ev.improvements?.length > 0 && (
          <ul className="mt-2.5 space-y-1">
            {ev.improvements.slice(0, 2).map((s, i) => (
              <li key={i} className="flex gap-2 text-xs leading-relaxed text-slate-400">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" /> {s}
              </li>
            ))}
          </ul>
        )}
        {ev.metrics?.words > 0 && (
          <p className="mt-2.5 text-[11px] text-slate-500">
            Speech metrics: {ev.metrics.words} words · {ev.metrics.wpm} wpm · {ev.metrics.fillers} fillers · {ev.metrics.hedges} hedging phrases
          </p>
        )}
      </div>
    </div>
  );
}

export default function InterviewRoom() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [meta, setMeta] = useState(null);
  const [turns, setTurns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [loadingNext, setLoadingNext] = useState(false);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hasNext, setHasNext] = useState(null);
  const [finishing, setFinishing] = useState(false);
  const [ttsOn, setTtsOn] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [remaining, setRemaining] = useState(null);

  const loadedRef = useRef(false);
  const qStartRef = useRef(Date.now());
  const submittingRef = useRef(false);
  const loadingNextRef = useRef(false);
  const finishingRef = useRef(false);
  const autoNextRef = useRef(null);
  const autoSubmitRef = useRef(null);
  const pendingIdRef = useRef(null);
  const lastSpokenIdRef = useRef(null);
  const usedVoiceRef = useRef(false);
  const bottomRef = useRef(null);

  const pending = useMemo(() => turns.find((t) => !t.answered) || null, [turns]);
  const answeredCount = turns.filter((t) => t.answered).length;
  pendingIdRef.current = pending?.id || null;

  const onSpeech = useCallback((text) => setAnswer(text), []);
  const { listening, supported, start: startMic, stop: stopMic } = useSpeechToText(onSpeech);

  // Total elapsed timer
  useEffect(() => {
    const started = Date.now();
    const iv = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(iv);
  }, []);

  // Cleanup on unmount
  useEffect(
    () => () => {
      stopSpeaking();
      clearTimeout(autoNextRef.current);
    },
    []
  );

  // Per-question timer (stress countdown / start timestamp)
  useEffect(() => {
    if (!pending) {
      setRemaining(null);
      return;
    }
    qStartRef.current = Date.now();
    lastSpokenIdRef.current = null;
    usedVoiceRef.current = false;
    if (!pending.time_limit_sec) {
      setRemaining(null);
      return;
    }
    const end = Date.now() + pending.time_limit_sec * 1000;
    setRemaining(pending.time_limit_sec);
    const iv = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        clearInterval(iv);
        autoSubmitRef.current?.();
      }
    }, 250);
    return () => clearInterval(iv);
  }, [pending?.id]);

  // Auto read aloud when a new question appears
  useEffect(() => {
    if (!pending || !ttsOn) return;
    if (lastSpokenIdRef.current === pending.id) return;
    lastSpokenIdRef.current = pending.id;
    speak(pending.question);
  }, [pending?.id, ttsOn]);

  // Auto scroll transcript
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, loadingNext, submitting]);

  // Initial load
  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    (async () => {
      try {
        const { data } = await api.get(`/interviews/${id}`);
        if (data.status === "completed") {
          navigate(`/interview/${id}/report`, { replace: true });
          return;
        }
        setMeta(data);
        setTtsOn(!!data.use_voice);
        const existing = data.turns || [];
        setTurns(existing);
        setLoading(false);
        if (existing.some((t) => !t.answered)) {
          // pending question already exists (e.g. after refresh)
        } else if (existing.length >= data.target_count) {
          setHasNext(false);
        } else {
          fetchNext();
        }
      } catch (err) {
        setLoadError(errMsg(err));
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function fetchNext() {
    if (loadingNextRef.current) return;
    loadingNextRef.current = true;
    clearTimeout(autoNextRef.current);
    setLoadingNext(true);
    try {
      const { data } = await api.get(`/interviews/${id}/next`);
      if (data.done) {
        setHasNext(false);
      } else {
        setTurns((prev) => [...prev.filter((t) => t.answered), data.turn]);
        setHasNext(null);
      }
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      loadingNextRef.current = false;
      setLoadingNext(false);
    }
  }

  async function submitAnswer({ auto = false } = {}) {
    if (!pending || submittingRef.current) return;
    const text = (answer || "").trim();
    const allowEmpty = auto || (meta?.mode === "stress" && remaining === 0);
    if (!allowEmpty && text.length < 2) {
      toast.error("Please type or speak an answer first.");
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    if (listening) stopMic();
    if (ttsOn) stopSpeaking();
    const duration = Math.max(1, Math.round((Date.now() - qStartRef.current) / 1000));
    try {
      const { data } = await api.post(`/interviews/${id}/answer`, {
        answer: text,
        duration_sec: duration,
        is_voice: usedVoiceRef.current,
      });
      setTurns((prev) =>
        prev.map((t) =>
          t.id === pending.id
            ? { ...t, answered: true, answer: text, duration_sec: duration, is_voice: usedVoiceRef.current, evaluation: data.evaluation }
            : t
        )
      );
      setHasNext(data.has_next);
      setAnswer("");
      usedVoiceRef.current = false;
      if (data.has_next && meta?.mode === "stress") {
        autoNextRef.current = setTimeout(() => {
          if (!pendingIdRef.current) fetchNext();
        }, 2000);
      }
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }
  autoSubmitRef.current = () => submitAnswer({ auto: true });

  async function finish() {
    if (finishingRef.current) return;
    if (!turns.some((t) => t.answered)) {
      toast.error("Answer at least one question before finishing.");
      return;
    }
    finishingRef.current = true;
    setFinishing(true);
    stopSpeaking();
    if (listening) stopMic();
    try {
      await api.post(`/interviews/${id}/finish`);
      navigate(`/interview/${id}/report`);
    } catch (err) {
      toast.error(errMsg(err));
      setFinishing(false);
      finishingRef.current = false;
    }
  }

  const toggleMic = () => {
    if (!supported) {
      toast.error("Voice input isn't supported in this browser. Try Chrome or Edge, or type your answer.");
      return;
    }
    if (listening) {
      stopMic();
    } else {
      if (ttsOn) stopSpeaking();
      usedVoiceRef.current = true;
      startMic(answer);
    }
  };

  const toggleTts = () => {
    setTtsOn((prev) => {
      const next = !prev;
      if (!next) stopSpeaking();
      return next;
    });
  };

  const requestFinish = () => {
    if (finishing) return;
    if (!turns.some((t) => t.answered)) {
      toast.error("Answer at least one question before finishing.");
      return;
    }
    const unanswered = !!pending;
    const msg = unanswered
      ? "End the interview now? Your current unanswered question will be skipped."
      : "End the interview and generate your report?";
    if (window.confirm(msg)) finish();
  };

  if (loading) return <Spinner label="Preparing your interview room…" />;

  if (loadError) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <p className="font-display text-lg font-semibold text-white">Couldn't open this interview</p>
        <p className="mt-2 text-sm text-slate-400">{loadError}</p>
        <Link to="/interview" className="mt-5 inline-block">
          <Button size="sm">Start a new interview</Button>
        </Link>
      </Card>
    );
  }

  const info = modeMeta(meta.mode);
  const target = meta.target_count || 5;
  const currentNumber = pending ? pending.index + 1 : Math.min(answeredCount, target);
  const progressPct = Math.min(100, (answeredCount / target) * 100);
  const stress = meta.mode === "stress";

  return (
    <div className="animate-fade-up">
      {/* Header */}
      <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/30 to-aqua-400/15 text-brand-200 ring-1 ring-brand-400/20">
            <info.icon size={18} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{info.label}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              {meta.difficulty && (
                <Badge tone={DIFF_TONE[meta.difficulty] || "slate"}>{meta.difficulty}</Badge>
              )}
              {meta.topic && <Badge tone="slate">{meta.topic}</Badge>}
              {stress && (
                <Badge tone="rose">
                  <Timer size={11} /> timed
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="slate" className="px-3 py-1.5 text-xs">
            <Clock size={13} /> {fmtClock(elapsed)}
          </Badge>
          <button
            onClick={toggleTts}
            title={ttsOn ? "Mute interviewer voice" : "Read questions aloud"}
            className={cn(
              "rounded-xl border p-2.5 transition",
              ttsOn
                ? "border-brand-400/40 bg-brand-500/15 text-brand-200"
                : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200"
            )}
          >
            {ttsOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <Button variant="danger" size="sm" onClick={requestFinish} loading={finishing}>
            {!finishing && <Square size={13} />} End interview
          </Button>
        </div>
      </Card>

      {/* Progress */}
      <div className="mb-5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-slate-400">
            Question {Math.max(1, currentNumber)} of {target}
            {pending && stress && remaining != null && (
              <span className={cn("ml-2 font-semibold", remaining <= 10 ? "text-rose-300" : "text-slate-300")}>
                · {remaining}s left
              </span>
            )}
          </span>
          <span className="text-slate-500">{answeredCount} answered</span>
        </div>
        <Bar value={progressPct} tone={stress ? "rose" : "violet"} />
      </div>

      {/* Transcript */}
      <div className="space-y-5">
        {turns.map((t) => (
          <div key={t.id} className="space-y-3">
            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-aqua-400 text-ink-950">
                <Bot size={16} />
              </div>
              <div className="min-w-0 max-w-[88%]">
                <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-400">Interviewer</span>
                  <span>· Q{t.index + 1}</span>
                  {t.topic && <Badge tone="slate">{t.topic}</Badge>}
                  {t.difficulty && <Badge tone={DIFF_TONE[t.difficulty] || "slate"}>{t.difficulty}</Badge>}
                </div>
                <div className="rounded-2xl rounded-tl-md border border-white/[0.07] bg-white/[0.045] px-4 py-3 text-sm leading-relaxed text-slate-100">
                  {t.question}
                </div>
              </div>
            </div>

            {t.answered && (
              <>
                <div className="flex justify-end">
                  <div className="max-w-[88%]">
                    <p className="mb-1 text-right text-[11px] text-slate-500">
                      You{t.is_voice ? " · voice" : ""}
                      {t.duration_sec ? ` · ${Math.round(t.duration_sec)}s` : ""}
                    </p>
                    <div className="whitespace-pre-wrap rounded-2xl rounded-tr-md bg-gradient-to-r from-brand-500/90 to-aqua-400/75 px-4 py-3 text-sm leading-relaxed text-ink-950">
                      {t.answer || (
                        <span className="italic opacity-70">No answer submitted — time ran out.</span>
                      )}
                    </div>
                  </div>
                </div>
                {t.evaluation && <EvalCard ev={t.evaluation} />}
              </>
            )}
          </div>
        ))}

        {loadingNext && (
          <div className="flex items-center gap-3 text-sm text-slate-400">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05]">
              <Loader2 size={15} className="animate-spin text-brand-300" />
            </span>
            Preparing your next question…
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer / actions */}
      <div className="sticky bottom-0 z-20 -mx-1 mt-6 px-1 pb-1">
        {pending ? (
          <Card className="border-ink/15 bg-[#f8f6f0]/95 p-4 shadow-[0_18px_40px_-22px_rgba(22,22,20,0.35)] backdrop-blur-md">
            {stress && remaining != null && (
              <div className="mb-3">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-rose-300">
                    <Timer size={13} /> {remaining}s remaining
                  </span>
                  <span className="text-slate-500">Auto-submits when time is up</span>
                </div>
                <Bar value={(remaining / (pending.time_limit_sec || 30)) * 100} tone="rose" className="h-1.5" />
              </div>
            )}
            <textarea
              className="input min-h-[92px] resize-y leading-relaxed"
              placeholder={
                listening ? "Listening… your words will appear here." : "Type your answer… or use the mic to speak."
              }
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={submitting}
              autoFocus
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleMic}
                  disabled={submitting || !supported}
                  title={supported ? (listening ? "Stop listening" : "Speak your answer") : "Voice input not supported in this browser"}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40",
                    listening
                      ? "mic-live border-rose-400/50 bg-rose-500/20 text-rose-200"
                      : "border-white/10 bg-white/[0.04] text-slate-200 hover:border-white/20 hover:bg-white/[0.08]"
                  )}
                >
                  {listening ? <Square size={15} /> : <Mic size={15} />}
                  {listening ? "Listening… stop" : "Speak"}
                </button>
                {listening && (
                  <span className="hidden text-xs text-brand-200 sm:inline">Listening — tap stop when you're done</span>
                )}
                {!supported && (
                  <span className="hidden text-xs text-slate-500 sm:inline">
                    Voice input needs Chrome or Edge — typing works everywhere.
                  </span>
                )}
              </div>
              <Button onClick={() => submitAnswer()} loading={submitting} disabled={listening && !answer.trim()}>
                {!submitting && <Send size={15} />}
                {submitting ? "Evaluating your answer…" : "Submit answer"}
              </Button>
            </div>
          </Card>
        ) : loadingNext ? null : hasNext === true ? (
          <Card className="flex flex-wrap items-center justify-between gap-3 border-ink/15 bg-[#f8f6f0]/95 p-4 shadow-[0_18px_40px_-22px_rgba(22,22,20,0.35)] backdrop-blur-md">
            <p className="text-sm text-slate-300">
              {stress ? "Next question coming up…" : "Nice work. Ready for the next question?"}
            </p>
            {stress ? (
              <Loader2 size={18} className="animate-spin text-rose-300" />
            ) : (
              <Button onClick={fetchNext}>
                Next question <ArrowRight size={16} />
              </Button>
            )}
          </Card>
        ) : hasNext === false ? (
          <Card className="flex flex-wrap items-center justify-between gap-3 border-emerald-400/30 bg-[#edf2ec] p-4 shadow-[0_18px_40px_-22px_rgba(22,22,20,0.35)] backdrop-blur-md">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                <CheckCircle2 size={19} />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">All questions answered!</p>
                <p className="text-xs text-slate-400">Get your detailed report, scores and improved answers.</p>
              </div>
            </div>
            <Button onClick={finish} loading={finishing}>
              {!finishing && <Sparkles size={15} />} Finish & see report
            </Button>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
