import { useId } from "react";

const PHRASES = [
  "PRACTICE · SCORE · IMPROVE · READINESS · ",
  "MOCKMATE · AI INTERVIEW COACH · ",
  "RESUME · INTERVIEW · FEEDBACK · ROADMAP · ",
  "PRACTICE · SCORE · IMPROVE · READINESS · ",
];

// Rough advance-width estimate for Inter Tight uppercase, per em.
function widthFactor(ch) {
  if (ch === " ") return 0.26;
  if (ch === "·" || ch === "—") return 0.36;
  if (ch === "I" || ch === "L") return 0.28;
  if (ch === "M" || ch === "W") return 0.84;
  return 0.58;
}

function naturalWidth(str, size) {
  let w = 0;
  for (const ch of str) w += widthFactor(ch) * size;
  return w;
}

export default function RingField({ className = "", spin = true }) {
  const uid = useId().replace(/:/g, "");
  const cx = 600;
  const cy = 600;
  const rings = [];

  let idx = 0;
  for (let r = 62; r <= 1064; r += 46, idx += 1) {
    const c = 2 * Math.PI * r;
    const phrase = PHRASES[idx % PHRASES.length];
    const size = 17 + Math.min(9, (r / 1064) * 9);
    const gap = idx % 4 === 1 ? 0.78 : idx % 5 === 3 ? 0.9 : 1;
    const target = c * gap;
    const repeats = Math.max(1, Math.round(target / naturalWidth(phrase, size)));
    const rot = (idx * 37 + 11) % 360;
    const weight = idx % 3 === 0 ? 600 : 500;
    const opacity = 0.4 + ((idx * 13) % 56) / 100;
    const id = `${uid}-r${idx}`;
    rings.push({
      id,
      r,
      c,
      text: phrase.repeat(repeats),
      target,
      rot,
      weight,
      opacity,
      size,
    });
  }

  return (
    <svg viewBox="0 0 1200 1200" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        {rings.map((ring) => (
          <path
            key={ring.id}
            id={ring.id}
            d={`M ${cx} ${cy - ring.r} a ${ring.r} ${ring.r} 0 1 1 0 ${2 * ring.r} a ${ring.r} ${ring.r} 0 1 1 0 ${-2 * ring.r}`}
          />
        ))}
      </defs>
      <g className={spin ? "rings-spin" : undefined}>
        {rings.map((ring) => (
          <g key={ring.id} transform={`rotate(${ring.rot} ${cx} ${cy})`}>
            <text
              fill="currentColor"
              fillOpacity={ring.opacity}
              fontFamily='"Inter Tight", Inter, system-ui, sans-serif'
              fontWeight={ring.weight}
              fontSize={ring.size}
              letterSpacing="0.01em"
            >
              <textPath href={`#${ring.id}`} startOffset="0" textLength={ring.target} lengthAdjust="spacing">
                {ring.text}
              </textPath>
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}
