import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { BookOpen, Building2, ChevronDown, Lightbulb, Mic, Search, X } from "lucide-react";
import { Badge, Button, Card, EmptyState, PageHeader, Spinner, cn } from "../components/UI";
import api, { errMsg } from "../lib/api";
import { DIFF_TONE } from "../lib/meta";

const PAGE_SIZE = 15;

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-medium transition",
        active
          ? "border-brand-400/60 bg-brand-500/20 text-white"
          : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200"
      )}
    >
      {children}
    </button>
  );
}

function QuestionCard({ q }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge tone="violet">{q.category}</Badge>
        <Badge tone="slate">{q.topic}</Badge>
        <Badge tone={DIFF_TONE[q.difficulty] || "slate"}>{q.difficulty}</Badge>
        {q.company && (
          <Badge tone="cyan">
            <Building2 size={11} /> {q.company}
          </Badge>
        )}
      </div>
      <p className="mt-3 text-sm font-medium leading-relaxed text-slate-100 sm:text-[15px]">{q.question}</p>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300 transition hover:text-brand-200"
      >
        <Lightbulb size={14} />
        {open ? "Hide sample answer" : "Show sample answer"}
        <ChevronDown size={14} className={cn("transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="mt-3 animate-fade-up rounded-xl border border-aqua-400/15 bg-aqua-400/[0.045] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-aqua-300">How to answer</p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{q.answer}</p>
        </div>
      )}
    </Card>
  );
}

export default function QuestionBank() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [company, setCompany] = useState("All");
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    api
      .get("/questions")
      .then((res) => setData(res.data))
      .catch((err) => toast.error(errMsg(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [search, category, difficulty, company]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const needle = search.trim().toLowerCase();
    return data.questions.filter((q) => {
      if (category !== "All" && q.category !== category) return false;
      if (difficulty !== "All" && q.difficulty !== difficulty) return false;
      if (company !== "All" && q.company !== company) return false;
      if (needle) {
        const hay = `${q.question} ${q.topic} ${q.category} ${q.company || ""} ${q.answer}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [data, search, category, difficulty, company]);

  const hasFilters = search.trim() || category !== "All" || difficulty !== "All" || company !== "All";
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setDifficulty("All");
    setCompany("All");
  };

  if (loading) return <Spinner label="Loading the question bank…" />;
  if (!data) return null;

  const shown = filtered.slice(0, visible);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Question Bank"
        subtitle="Curated HR, technical, coding, project and company-specific questions with model answer frameworks — filter by anything and drill in."
        actions={
          <Link to="/interview">
            <Button size="sm">
              <Mic size={15} /> Practice live
            </Button>
          </Link>
        }
      />

      {/* Filters */}
      <Card className="p-4 sm:p-5">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="input pl-10 pr-10"
            placeholder="Search questions, topics, companies…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-white/[0.06] hover:text-slate-200"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Category</p>
            <div className="flex flex-wrap gap-2">
              <FilterChip active={category === "All"} onClick={() => setCategory("All")}>
                All
              </FilterChip>
              {data.categories.map((c) => (
                <FilterChip key={c} active={category === c} onClick={() => setCategory(c)}>
                  {c}
                </FilterChip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Difficulty</p>
              <div className="flex flex-wrap gap-2">
                <FilterChip active={difficulty === "All"} onClick={() => setDifficulty("All")}>
                  All
                </FilterChip>
                {data.difficulties.map((d) => (
                  <FilterChip key={d} active={difficulty === d} onClick={() => setDifficulty(d)}>
                    {d}
                  </FilterChip>
                ))}
              </div>
            </div>

            <div className="sm:w-56">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Company</p>
              <select className="input py-2.5" value={company} onChange={(e) => setCompany(e.target.value)}>
                <option value="All">All companies</option>
                {data.companies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3.5">
          <p className="text-xs text-slate-400">
            Showing <span className="font-semibold text-white">{filtered.length}</span> of{" "}
            <span className="font-semibold text-white">{data.questions.length}</span> questions
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-brand-300 hover:text-brand-200"
            >
              Clear filters
            </button>
          )}
        </div>
      </Card>

      {/* List */}
      {shown.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={BookOpen}
            title="No questions match those filters"
            text="Try a different keyword, category or difficulty."
            action={
              <Button size="sm" variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-5 space-y-3">
            {shown.map((q) => (
              <QuestionCard key={q.id} q={q} />
            ))}
          </div>
          {visible < filtered.length && (
            <div className="mt-6 text-center">
              <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                Show more ({filtered.length - visible} remaining)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
