import type { GuideId } from "@/lib/know-your-numbers/copy.en";

export type FigureSex = "male" | "female";

/**
 * Original ObeNext measurement illustrations (inline SVG, no image downloads).
 * Front-view figure in male or female proportions; the waist guide adds a
 * side-view inset labelling the lowest rib, top of the hip bone, the midpoint
 * and the mid-axillary line (WHO protocol).
 */
const BODY = {
  male: { s: 25, w: 17, h: 19, armOut: 7 },
  female: { s: 20, w: 13, h: 22, armOut: 5 },
} as const;

const C = 60; // figure centre x

function bodyPath(sex: FigureSex) {
  const { s, w, h } = BODY[sex];
  return [
    `M ${C - 6} 40`,
    `C ${C - 6} 46 ${C - s} 44 ${C - s} 55`,
    `C ${C - s + 2} 72 ${C - w} 82 ${C - w} 96`,
    `C ${C - w} 106 ${C - h} 112 ${C - h} 124`,
    `L ${C - h + 7} 206 L ${C - 3} 206 L ${C} 142 L ${C + 3} 206 L ${C + h - 7} 206`,
    `L ${C + h} 124`,
    `C ${C + h} 112 ${C + w} 106 ${C + w} 96`,
    `C ${C + w} 82 ${C + s - 2} 72 ${C + s} 55`,
    `C ${C + s} 44 ${C + 6} 46 ${C + 6} 40 Z`,
  ].join(" ");
}

function armPaths(sex: FigureSex) {
  const { s, armOut } = BODY[sex];
  return [
    `M ${C - s + 1} 56 C ${C - s - armOut} 72 ${C - s - armOut - 2} 100 ${C - s - armOut + 1} 128`,
    `M ${C + s - 1} 56 C ${C + s + armOut} 72 ${C + s + armOut + 2} 100 ${C + s + armOut - 1} 128`,
  ];
}

function Tape({ y, rx, label }: { y: number; rx: number; label?: string }) {
  return (
    <g>
      <path d={`M ${C - rx} ${y} A ${rx} 3.6 0 0 1 ${C + rx} ${y}`} fill="none" stroke="#9cb84a" strokeWidth="2.4" strokeDasharray="2 2" />
      <path d={`M ${C - rx} ${y} A ${rx} 3.6 0 0 0 ${C + rx} ${y}`} fill="none" stroke="#c6e46f" strokeWidth="3.4" />
      <path d={`M ${C - rx} ${y} A ${rx} 3.6 0 0 0 ${C + rx} ${y}`} fill="none" stroke="#1f4a2c" strokeWidth="1" strokeDasharray="1 3" />
      {label ? <line x1={C + rx + 2} y1={y} x2="96" y2={y} stroke="currentColor" strokeWidth=".8" /> : null}
      {label ? <text x="98" y={y + 3} fontSize="8.5" fontWeight="700" fill="currentColor">{label}</text> : null}
    </g>
  );
}

function Person({ sex }: { sex: FigureSex }) {
  return (
    <g>
      {sex === "female" ? <path d="M 46 24 C 44 6 76 6 74 24 C 76 36 74 44 70 46 L 50 46 C 46 44 44 36 46 24 Z" fill="#2f5e3a" opacity=".85" /> : null}
      <rect x={C - 5} y="32" width="10" height="11" rx="3" fill="#dcebd3" stroke="#1f4a2c" strokeWidth="1.2" />
      {armPaths(sex).map((d) => (
        <path key={d} d={d} fill="none" stroke="#1f4a2c" strokeWidth="9.5" strokeLinecap="round" />
      ))}
      {armPaths(sex).map((d) => (
        <path key={`${d}-fill`} d={d} fill="none" stroke="#dcebd3" strokeWidth="7" strokeLinecap="round" />
      ))}
      <path d={bodyPath(sex)} fill="#e7f2e1" stroke="#1f4a2c" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx={C} cy="24" r="12" fill="#dcebd3" stroke="#1f4a2c" strokeWidth="1.4" />
      {sex === "male" ? <path d="M 48.5 20 C 50 9 70 9 71.5 20 C 66 15 54 15 48.5 20 Z" fill="#2f5e3a" /> : <path d="M 49 21 C 52 11 68 11 71 21 C 64 16 56 16 49 21 Z" fill="#2f5e3a" />}
    </g>
  );
}

function WaistInset() {
  // Side view of the torso: front is to the left, back to the right.
  return (
    <g transform="translate(126 40)">
      <rect x="0" y="0" width="94" height="132" rx="12" fill="#fff" stroke="#c8dac2" />
      <text x="8" y="14" fontSize="8" fontWeight="700" fill="currentColor">Side view</text>
      <path d="M 30 22 C 22 40 20 60 24 78 C 26 90 26 100 30 116 L 66 116 C 68 98 70 86 70 70 C 70 50 66 34 62 22 Z" fill="#e7f2e1" stroke="#1f4a2c" strokeWidth="1.2" />
      <line x1="47" y1="20" x2="47" y2="122" stroke="#5d8c2e" strokeWidth="1" strokeDasharray="3 3" />
      <text x="47" y="129" fontSize="6.5" textAnchor="middle" fill="currentColor">mid-axillary line</text>
      <path d="M 26 50 C 38 56 56 56 68 52" fill="none" stroke="#1f4a2c" strokeWidth="1.1" />
      <text x="72" y="49" fontSize="6.8" fill="currentColor">lowest</text>
      <text x="72" y="57" fontSize="6.8" fill="currentColor">rib</text>
      <path d="M 28 96 C 38 90 56 90 68 94" fill="none" stroke="#1f4a2c" strokeWidth="1.1" />
      <text x="72" y="93" fontSize="6.8" fill="currentColor">top of</text>
      <text x="72" y="101" fontSize="6.8" fill="currentColor">hip bone</text>
      <line x1="22" y1="73" x2="72" y2="73" stroke="#c6e46f" strokeWidth="3.2" />
      <circle cx="47" cy="73" r="2.4" fill="#1f4a2c" />
      <text x="72" y="76" fontSize="6.8" fontWeight="700" fill="currentColor">midpoint</text>
    </g>
  );
}

export function MeasureFigure({ kind, alt, sex = "female" }: { kind: GuideId; alt: string; sex?: FigureSex }) {
  const { w, h } = BODY[sex];
  const width = kind === "waist" ? 226 : kind === "neck" ? 182 : 150;
  return (
    <svg viewBox={`0 0 ${width} 220`} role="img" aria-label={alt} width={width * 0.78} height={220 * 0.78} style={{ color: "#13261a", flex: "none" }}>
      <title>{alt}</title>
      {kind === "height" ? (
        <g>
          <rect x="96" y="2" width="6" height="210" fill="#c8dac2" />
          <rect x={C - 4} y="6" width="46" height="5" rx="1.5" fill="#5d8c2e" />
          <line x1="112" y1="9" x2="112" y2="206" stroke="#1f4a2c" strokeWidth="1" />
          <path d="M 108 14 L 112 9 L 116 14 M 108 201 L 112 206 L 116 201" fill="none" stroke="#1f4a2c" strokeWidth="1" />
          <text x="118" y="110" fontSize="8.5" fontWeight="700" fill="currentColor" transform="rotate(90 118 110)">height</text>
        </g>
      ) : null}
      {kind === "weight" ? (
        <g>
          <rect x="28" y="203" width="64" height="12" rx="4" fill="#1f4a2c" />
          <rect x="52" y="206" width="16" height="6" rx="1.5" fill="#c6e46f" />
        </g>
      ) : null}
      <Person sex={sex} />
      {kind === "neck" ? <Tape y={38} rx={6.5} label="below Adam's apple" /> : null}
      {kind === "waist" ? <Tape y={96} rx={w + 1.5} /> : null}
      {kind === "hip" ? <Tape y={126} rx={h + 1.5} label="widest part" /> : null}
      {kind === "waist" ? <WaistInset /> : null}
      <line x1="10" y1="212" x2="100" y2="212" stroke="#c8dac2" strokeWidth="1.2" />
    </svg>
  );
}
