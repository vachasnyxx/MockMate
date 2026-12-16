import { useId } from "react";
import { Loader2 } from "lucide-react";

export function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}

const VARIANTS = {
  primary:
    "bg-gradient-to-r from-brand-500 to-aqua-400 text-ink-950 shadow-lg shadow-brand-500/20 hover:brightness-110",
  outline: "border border-white/15 bg-white/[0.03] text-slate-100 hover:border-white/25 hover:bg-white/[0.08]",
  ghost: "text-slate-300 hover:bg-white/[0.06] hover:text-white",
  soft: "border border-brand-400/20 bg-brand-500/15 text-brand-200 hover:bg-brand-500/25",
  danger: "border border-rose-500/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20",
  green: "border border-emerald-400/20 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3.5 text-base",
};

export function Button({ variant = "primary", size = "md", loading = false, className, children, disabled, ...props }) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60 disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

const TONES = {
  violet: "border-brand-400/25 bg-brand-500/15 text-brand-200",
  cyan: "border-aqua-400/25 bg-aqua-400/10 text-aqua-300",
  green: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  amber: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  rose: "border-rose-400/25 bg-rose-400/10 text-rose-300",
  slate: "border-white/10 bg-white/[0.05] text-slate-300",
};

export function Badge({ tone = "slate", className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none",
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
  if (v == null) return "#64748b";
  if (v >= 80) return "#34d399";
  if (v >= 60) return "#22d3ee";
  if (v >= 40) return "#fbbf24";
  return "#fb7185";
}

export function ScoreRing({ value, size = 128, stroke = 10, label, suffix = "" }) {
  const id = useId().replace(/:/g, "");
  const has = value != null && !Number.isNaN(Number(value));
  const v = has ? Math.max(0, Math.min(100, Number(value))) : 0;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = scoreColor(has ? v : null);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        {has && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#${id})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c - (v / 100) * c}
            style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(.4,0,.2,1)" }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display font-extrabold leading-none text-white" style={{ fontSize: size * 0.27 }}>
          {has ? `${Math.round(v)}${suffix}` : "—"}
        </span>
        {label && (
          <span className="mt-1.5 px-2 text-center text-[9px] font-semibold uppercase tracking-widest text-slate-400">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

export function Bar({ value = 0, tone = "violet", className }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  const tones = {
    violet: "from-brand-500 to-aqua-400",
    green: "from-emerald-500 to-teal-300",
    amber: "from-amber-500 to-yellow-300",
    rose: "from-rose-500 to-orange-400",
    cyan: "from-aqua-500 to-sky-300",
  };
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-white/[0.07]", className)}>
      <div
        className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-700", tones[tone] || tones.violet)}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

export function Spinner({ label = "Loading…", className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 py-20 text-slate-400", className)}>
      <Loader2 size={26} className="animate-spin text-brand-400" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action, className }) {
  return (
    <div className={cn("card flex flex-col items-center justify-center px-6 py-12 text-center", className)}>
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-300">
          <Icon size={26} />
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      {text && <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-400">{text}</p>}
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
          checked ? "border-brand-400/50 bg-brand-500/80" : "border-white/15 bg-white/[0.06]"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-all",
            checked ? "left-[22px]" : "left-0.5"
          )}
          style={{ width: 18, height: 18 }}
        />
      </span>
      {label && <span className="text-sm text-slate-200">{label}</span>}
    </button>
  );
}
