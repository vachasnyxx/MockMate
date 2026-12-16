import { cn } from "./UI";

export default function Logo({ size = "md", className }) {
  const box = size === "lg" ? "h-11 w-11 rounded-2xl" : size === "sm" ? "h-8 w-8 rounded-xl" : "h-9 w-9 rounded-xl";
  const text = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex shrink-0 items-center justify-center bg-gradient-to-br from-brand-500 to-aqua-400 text-ink-950 shadow-lg shadow-brand-500/25",
          box
        )}
      >
        <svg viewBox="0 0 24 24" fill="none" className={size === "lg" ? "h-6 w-6" : "h-5 w-5"}>
          <path
            d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H12l-3.6 3.2a.5.5 0 0 1-.84-.37V16H7.5A2.5 2.5 0 0 1 5 13.5v-7Z"
            fill="currentColor"
          />
          <path d="M9 9.2h6M9 12h3.5" stroke="white" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </span>
      <span className={cn("font-display font-extrabold tracking-tight text-white", text)}>
        Mock<span className="gradient-text">Mate</span>
      </span>
    </span>
  );
}
