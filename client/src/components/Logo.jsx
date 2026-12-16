import { cn } from "./UI";

export default function Logo({ size = "md", tone = "dark", className }) {
  const mark = size === "lg" ? "h-10 w-10 rounded-[7px]" : size === "sm" ? "h-7 w-7 rounded-[5px]" : "h-8 w-8 rounded-[6px]";
  const text = size === "lg" ? "text-[23px]" : size === "sm" ? "text-[16px]" : "text-[19px]";
  const dark = tone === "light"; // light = for use on an ink background

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative grid shrink-0 place-items-center overflow-hidden",
          dark ? "bg-paper" : "bg-ink",
          mark
        )}
      >
        <span
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${dark ? "#161614" : "#f1efe8"} 1.05px, transparent 1.25px)`,
            backgroundSize: "4.6px 4.6px",
            backgroundPosition: "center",
            opacity: 0.92,
          }}
        />
      </span>
      <span
        className={cn(
          "font-display font-semibold tracking-[-0.04em]",
          dark ? "text-paper" : "text-ink",
          text
        )}
      >
        MockMate
      </span>
    </span>
  );
}
