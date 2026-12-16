import { useId } from "react";
import { Loader2 } from "lucide-react";

export function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}

const VARIANTS = {
  primary: "bg-ink text-paper hover:bg-[#2b2b26] active:translate-y-px",
  outline: "border border-ink/25 bg-transparent text-ink hover:border-ink hover:bg-ink/[0.05] active:translate-y-px",
  ghost: "text-ink/65 hover:bg-ink/[0.06] hover:text-ink",
  soft: "border border-ink/15 bg-ink/[0.06] text-ink hover:bg-ink/[0.1]",
  danger: "border border-rose-500/30 bg-rose-500/[0.08] text-rose-300 hover:bg-rose-500/[0.14]",
  green: "border border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-300 hover:bg-emerald-400/[0.14]",
};

const SIZES = {
  sm: "px-3 py-1.5 text-[10.5px]",
  md: "px-4 py-2.5 text-[11px]",
  lg: "px-6 py-3.5 text-[12px]",
};

export function Button({ variant = "primary", size = "md", loading = false, className, children, disabled, ...props }) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-mono font-medium uppercase tracking-[0.1em] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-45",
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
    >
      {loading && <Loader2 size={15} className="animate-spin" />}
      {children}
    </button>
  );
}

const TONES = {
  violet: "border-ink/25 bg-ink/[0.05] text-ink/85",
  cyan: "border-ink/20 bg-transparent text-ink/75",
  green: "border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-300",
  amber: "border-amber-400/30 bg-amber-400/[0.08] text-amber-300",
  rose: "border-rose-400/30 bg-rose-400/[0.08] text-rose-300",
  slate: "border-ink/15 bg-transparent text-ink/60",
};

export function Badge({ tone = "slate", className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[9.5px] font-medium uppercase leading-none tracking-[0.08em]",
        TONES[tone] || TONES.slate,
        className
      )}
    >
      {children}
    </span>
  );
}

export function Card({ className, children, ...props }) {
  return (
    <div className={cn("card", className)} {...props}>
      {children}
    </div>
  );
}

export function scoreTone(v) {
  if (v == null) return "slate";
  if (v >= 80) return "green";
  if (v >= 60) return "cyan";
  if (v >= 40) return "amber";
  return "rose";
}

export function scoreColor(v) {
  if (v == null) return "#a8a498";
  if (v >= 80) return "#2c6a4e";
  if (v >= 60) return "#3a3933";
  if (v >= 40) return "#8f6214";
  return "#a43a2b";
}

export function ScoreRing({ value, size = 128, stroke = 9, label, suffix = "" }) {
  const id = useId().replace(/:/g, "");
  const has = value != null && !Number.isNaN(Number(value));
  const v = has ? Math.max(0, Math.min(100, Number(value))) : 0;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = scoreColor(has ? v : null);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(22,22,20,0.10)" strokeWidth={stroke} />
        {has && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c - (v / 100) * c}
            style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(.4,0,.2,1)" }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-display font-semibold leading-none tracking-[-0.05em] text-ink"
          style={{ fontSize: size * 0.29 }}
        >
          {has ? `${Math.round(v)}${suffix}` : "—"}
        </span>
        {label && (
          <span
            className="mt-1.5 px-2 text-center font-mono text-[8.5px] font-medium uppercase tracking-[0.12em] text-ink/50"
            style={{ maxWidth: size * 0.72 }}
          >
            {label}
          </span>
        )}
      </div>
      <span className="sr-only">{label ? `${label}: ` : ""}{has ? Math.round(v) : "not available"}</span>
    </div>
  );
}

export function Bar({ value = 0, tone = "violet", className }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  const tones = {
    violet: "bg-ink",
    green: "bg-emerald-400",
    amber: "bg-amber-400",
    rose: "bg-rose-400",
    cyan: "bg-aqua-300",
  };
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-ink/10", className)}>
      <div
        className={cn("h-full rounded-full transition-all duration-700", tones[tone] || tones.violet)}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

export function Spinner({ label = "Loading…", className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 py-20 text-ink/55", className)}>
      <Loader2 size={24} className="animate-spin text-ink" />
      <span className="font-mono text-[10.5px] uppercase tracking-[0.14em]">{label}</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-ink/12 pb-6">
      <div className="min-w-0">
        <h1 className="font-display text-[28px] font-medium leading-[1.05] tracking-[-0.04em] text-ink sm:text-[34px]">
          {title}
        </h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/55">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action, className }) {
  return (
    <div className={cn("card flex flex-col items-center justify-center px-6 py-12 text-center", className)}>
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-ink/15 bg-ink/[0.04] text-ink/75">
          <Icon size={22} strokeWidth={1.75} />
        </div>
      )}
      <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-ink">{title}</h3>
      {text && <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink/55">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-3 text-left"
      aria-pressed={checked}
    >
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors",
          checked ? "border-ink bg-ink" : "border-ink/20 bg-ink/[0.06]"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 rounded-full transition-all duration-200",
            checked ? "left-[22px] bg-paper" : "left-0.5 bg-[#fdfcf9] shadow-sm"
          )}
          style={{ width: 18, height: 18, boxShadow: checked ? "none" : "0 1px 2px rgba(22,22,20,0.25)" }}
        />
      </span>
      {label && <span className="text-sm text-ink/80">{label}</span>}
    </button>
  );
}
