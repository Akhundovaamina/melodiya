"use client";
import type { InstrumentSlug } from "@/types";

type Pt = { x: number; y: number; side: "L" | "R" };

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1 };
const FILL = "rgb(var(--rgb-beige) / .9)";
const BRASS = "var(--stone)";

function frets(x1: number, x2: number, y1: number, y2: number, n: number) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const t = 1 - Math.pow(1 - i / n, 1.35);
    const y = y1 + (y2 - y1) * t;
    out.push(<line key={`f${i}`} x1={x1} x2={x2} y1={y} y2={y} {...S} stroke={BRASS} strokeWidth={1.1} />);
  }
  return out;
}
function strings(xs: number[], y1: number, y2: number) {
  return xs.map((x, i) => <line key={`s${i}`} x1={x} x2={x} y1={y1} y2={y2} {...S} strokeWidth={0.7} opacity={0.8} />);
}

const ART: Record<InstrumentSlug, { body: React.ReactNode; pts: Pt[] }> = {
  tar: {
    body: (
      <>
        <rect x="188" y="18" width="24" height="78" rx="6" {...S} />
        {[30, 44, 58, 72, 86].map((y, i) => <line key={y} x1={i % 2 ? 212 : 176} x2={i % 2 ? 224 : 188} y1={y} y2={y} {...S} strokeWidth={3} />)}
        <rect x="192" y="96" width="16" height="206" {...S} fill={FILL} />
        {frets(192, 208, 108, 292, 16)}
        <path d="M200,298 C240,298 252,320 248,345 C246,362 236,370 238,375 C268,382 268,472 200,480 C132,472 132,382 162,375 C164,370 154,362 152,345 C148,320 160,298 200,298 Z" {...S} fill={FILL} />
        <ellipse cx="200" cy="428" rx="38" ry="36" {...S} fill="rgb(var(--rgb-cream) / .9)" />
        <rect x="186" y="436" width="28" height="6" rx="2" {...S} />
        {strings([196, 200, 204], 24, 456)}
        <path d="M300,388 q14,8 8,28 q-10,6 -16,-2 q-4,-16 8,-26z" {...S} />
      </>
    ),
    pts: [
      { x: 200, y: 55, side: "L" }, { x: 206, y: 210, side: "R" }, { x: 194, y: 150, side: "L" },
      { x: 204, y: 265, side: "R" }, { x: 246, y: 340, side: "R" }, { x: 172, y: 425, side: "L" }, { x: 304, y: 402, side: "R" },
    ],
  },
  kamancha: {
    body: (
      <>
        <circle cx="200" cy="34" r="14" {...S} />
        <path d="M200,12 l0,-6" {...S} />
        {[50, 64, 78].map((y) => <g key={y}><line x1="182" x2="192" y1={y} y2={y} {...S} strokeWidth={3} /><line x1="208" x2="218" y1={y} y2={y} {...S} strokeWidth={3} /></g>)}
        <rect x="192" y="48" width="16" height="200" {...S} fill={FILL} />
        <circle cx="200" cy="300" r="58" {...S} fill={FILL} />
        <ellipse cx="200" cy="306" rx="40" ry="42" {...S} fill="rgb(var(--rgb-cream) / .9)" />
        <rect x="188" y="318" width="24" height="5" rx="2" {...S} />
        <line x1="200" y1="358" x2="200" y2="468" {...S} strokeWidth={3} />
        <circle cx="200" cy="472" r="5" {...S} />
        {strings([197, 200, 203], 40, 330)}
        <path d="M58,230 Q210,268 372,318" {...S} stroke={BRASS} />
        <path d="M62,242 Q210,276 366,326" {...S} strokeWidth={0.7} />
        <rect x="52" y="226" width="12" height="20" rx="3" {...S} transform="rotate(14 58 236)" />
      </>
    ),
    pts: [
      { x: 200, y: 34, side: "L" }, { x: 206, y: 140, side: "R" }, { x: 202, y: 215, side: "L" }, { x: 252, y: 278, side: "R" },
      { x: 200, y: 321, side: "L" }, { x: 200, y: 430, side: "R" }, { x: 110, y: 246, side: "L" },
    ],
  },
  guitar: {
    body: (
      <>
        <path d="M184,20 L216,20 L212,96 L188,96 Z" {...S} />
        {[34, 54, 74].map((y) => <g key={y}><circle cx="176" cy={y} r="4.5" {...S} /><circle cx="224" cy={y} r="4.5" {...S} /></g>)}
        <rect x="190" y="96" width="20" height="160" {...S} fill={FILL} />
        {frets(190, 210, 108, 252, 13)}
        <path d="M200,250 C250,250 262,280 255,310 C250,332 240,338 245,350 C292,370 294,472 200,482 C106,472 108,370 155,350 C160,338 150,332 145,310 C138,280 150,250 200,250Z" {...S} fill={FILL} />
        <circle cx="200" cy="330" r="30" {...S} stroke={BRASS} strokeWidth={1} />
        <circle cx="200" cy="330" r="24" {...S} fill="rgb(var(--rgb-ink) / .85)" />
        <rect x="176" y="418" width="48" height="10" rx="3" {...S} />
        {strings([193.5, 196.1, 198.7, 201.3, 203.9, 206.5], 24, 422)}
      </>
    ),
    pts: [
      { x: 200, y: 50, side: "L" }, { x: 210, y: 200, side: "R" }, { x: 190, y: 140, side: "L" },
      { x: 224, y: 330, side: "R" }, { x: 190, y: 423, side: "L" }, { x: 205, y: 385, side: "R" },
    ],
  },
  violin: {
    body: (
      <>
        <circle cx="200" cy="34" r="12" {...S} />
        <path d="M200,34 m-6,0 a6,6 0 1,1 6,6 a3,3 0 1,1 -3,-3" {...S} strokeWidth={1} />
        <rect x="194" y="46" width="12" height="42" rx="3" {...S} />
        {[56, 70, 82].map((y) => <g key={y}><line x1="182" x2="194" y1={y} y2={y} {...S} strokeWidth={3} /><line x1="206" x2="218" y1={y} y2={y} {...S} strokeWidth={3} /></g>)}
        <rect x="194" y="88" width="12" height="104" {...S} />
        <path d="M200,190 C240,190 262,200 258,240 C256,262 240,268 242,285 C244,300 262,305 268,330 C278,380 260,440 200,446 C140,440 122,380 132,330 C138,305 156,300 158,285 C160,268 144,262 142,240 C138,200 160,190 200,190Z" {...S} fill={FILL} />
        <path d="M191,190 L209,190 L211,300 L189,300 Z" {...S} fill="rgb(var(--rgb-ink) / .8)" />
        <path d="M176,300 c-8,10 8,18 0,28 c-8,10 8,18 0,26" {...S} strokeWidth={1.2} />
        <path d="M224,300 c8,10 -8,18 0,28 c8,10 -8,18 0,26" {...S} strokeWidth={1.2} />
        <path d="M184,334 Q200,324 216,334" {...S} />
        <path d="M190,362 L210,362 L214,412 L186,412 Z" {...S} fill="rgb(var(--rgb-ink) / .8)" />
        <ellipse cx="222" cy="430" rx="20" ry="8" {...S} />
        {strings([197, 199, 201, 203], 44, 362)}
        <line x1="46" y1="476" x2="384" y2="128" {...S} stroke={BRASS} />
        <line x1="52" y1="480" x2="388" y2="134" {...S} strokeWidth={0.6} />
        <rect x="40" y="466" width="18" height="12" rx="2" {...S} transform="rotate(-46 49 472)" />
      </>
    ),
    pts: [
      { x: 200, y: 34, side: "L" }, { x: 206, y: 140, side: "R" }, { x: 202, y: 250, side: "L" }, { x: 226, y: 328, side: "R" },
      { x: 200, y: 330, side: "L" }, { x: 232, y: 430, side: "R" }, { x: 112, y: 408, side: "L" },
    ],
  },
  piano: {
    body: (
      <>
        <rect x="46" y="92" width="308" height="22" rx="6" {...S} fill={FILL} />
        <rect x="60" y="114" width="280" height="290" rx="10" {...S} fill={FILL} />
        <rect x="86" y="132" width="228" height="104" rx="6" {...S} fill="rgb(var(--rgb-cream) / .9)" />
        {Array.from({ length: 22 }, (_, i) => <line key={i} x1={96 + i * 10} x2={92 + i * 10.2} y1="140" y2="228" {...S} strokeWidth={0.6} />)}
        <rect x="66" y="262" width="268" height="58" rx="3" {...S} fill="rgb(var(--rgb-cream) / .95)" />
        {Array.from({ length: 13 }, (_, i) => <line key={i} x1={66 + (i + 1) * (268 / 14)} x2={66 + (i + 1) * (268 / 14)} y1="262" y2="320" {...S} strokeWidth={0.8} />)}
        {[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((i) => <rect key={i} x={66 + (i + 1) * (268 / 14) - 6} y="262" width="12" height="34" rx="1.5" fill="var(--c-ink)" />)}
        <line x1="70" y1="404" x2="70" y2="470" {...S} strokeWidth={4} />
        <line x1="330" y1="404" x2="330" y2="470" {...S} strokeWidth={4} />
        {[176, 200, 224].map((x) => <rect key={x} x={x - 7} y="438" width="14" height="10" rx="3" {...S} stroke={BRASS} />)}
      </>
    ),
    pts: [
      { x: 200, y: 103, side: "L" }, { x: 290, y: 184, side: "R" }, { x: 110, y: 310, side: "L" }, { x: 250, y: 278, side: "R" }, { x: 200, y: 443, side: "L" },
    ],
  },
  nagara: {
    body: (
      <>
        <path d="M90,180 L96,360 M310,180 L304,360" {...S} />
        <path d="M96,360 A104,30 0 0,0 304,360" {...S} />
        <path d="M90,180 L96,360 A104,30 0 0,0 304,360 L310,180 Z" fill={FILL} />
        <ellipse cx="200" cy="180" rx="110" ry="30" {...S} fill="rgb(var(--rgb-cream) / .95)" />
        <ellipse cx="200" cy="180" rx="96" ry="24" {...S} stroke={BRASS} strokeWidth={1} />
        {Array.from({ length: 8 }, (_, i) => {
          const x = 100 + i * 28;
          return <path key={i} d={`M${x},208 L${x + 14},376 L${x + 28},208`} {...S} strokeWidth={0.9} />;
        })}
        <path d="M96,210 A104,30 0 0,0 304,210" {...S} stroke={BRASS} strokeWidth={1.2} />
        <path d="M96,336 A104,30 0 0,0 304,336" {...S} stroke={BRASS} strokeWidth={1.2} />
        <line x1="118" y1="48" x2="226" y2="156" {...S} strokeWidth={3} />
        <circle cx="228" cy="158" r="5" {...S} />
        <line x1="300" y1="44" x2="196" y2="152" {...S} strokeWidth={3} />
        <circle cx="194" cy="154" r="5" {...S} />
      </>
    ),
    pts: [
      { x: 200, y: 172, side: "L" }, { x: 300, y: 300, side: "R" }, { x: 140, y: 270, side: "L" }, { x: 270, y: 72, side: "R" },
    ],
  },
  vocal: {
    body: (
      <>
        <path d="M200,52 C246,52 268,86 266,124 C266,138 274,146 272,152 C268,158 262,158 262,164 C262,176 252,186 236,186 L232,200" {...S} />
        <path d="M200,52 C160,52 140,84 142,124 C144,152 156,172 172,184 L170,220" {...S} />
        <path d="M232,200 L236,234 C268,240 300,256 318,290 L332,480" {...S} />
        <path d="M170,220 C140,236 96,250 82,292 L68,480" {...S} />
        <path d="M178,96 C192,88 210,90 220,100" {...S} stroke={BRASS} strokeWidth={1} />
        <path d="M172,112 C190,100 214,102 228,116" {...S} stroke={BRASS} strokeWidth={1} />
        <path d="M168,128 C188,116 216,118 232,132" {...S} stroke={BRASS} strokeWidth={1} />
        <path d="M194,206 L202,224 L210,206" {...S} />
        <path d="M282,146 q18,-6 34,2 M286,158 q22,-2 44,10 M282,170 q18,4 30,16" {...S} stroke={BRASS} strokeWidth={1.2} />
        <ellipse cx="164" cy="330" rx="38" ry="62" {...S} strokeWidth={0.8} opacity={0.5} />
        <ellipse cx="236" cy="330" rx="38" ry="62" {...S} strokeWidth={0.8} opacity={0.5} />
        <path d="M110,418 Q200,362 290,418" {...S} stroke={BRASS} strokeWidth={2} />
      </>
    ),
    pts: [
      { x: 204, y: 108, side: "L" }, { x: 202, y: 214, side: "R" }, { x: 316, y: 160, side: "R" }, { x: 200, y: 392, side: "L" },
    ],
  },
};

function layoutLabels(pts: Pt[]): number[] {
  // Etiketlər üst-üstə düşməsin
  const ys = pts.map((p) => p.y);
  (["L", "R"] as const).forEach((side) => {
    const idx = pts.map((p, i) => (p.side === side ? i : -1)).filter((i) => i >= 0).sort((a, b) => pts[a].y - pts[b].y);
    let last = -Infinity;
    idx.forEach((i) => { ys[i] = Math.max(pts[i].y, last + 40); last = ys[i]; });
  });
  return ys;
}

export function InstrumentArt({
  slug, labels, className = "", draw = 1, title,
}: { slug: InstrumentSlug; labels?: string[]; className?: string; draw?: number; title?: string }) {
  const art = ART[slug as keyof typeof ART];
  if (!art) return null; // admindən yeni əlavə olunmuş alətin sxemi yoxdur
  const withLabels = !!labels;
  const ys = layoutLabels(art.pts);
  const vb = withLabels ? "-170 0 740 500" : "0 0 400 500";
  return (
    <svg viewBox={vb} className={`text-ink ${className}`} role="img" aria-label={title}>
      <g style={{ strokeDasharray: 1, strokeDashoffset: 1 - draw, transition: "stroke-dashoffset .3s linear" }}>{art.body}</g>
      {withLabels && art.pts.map((p, i) => {
        const L = p.side === "L";
        const lx = L ? 10 : 390;
        const ty = ys[i];
        return (
          <g key={i} className="anat" style={{ opacity: draw >= 1 ? 1 : 0, transition: `opacity .8s ${0.25 + i * 0.12}s` }}>
            <circle cx={p.x} cy={p.y} r="3.5" fill="var(--ember-500)" />
            <circle cx={p.x} cy={p.y} r="8" fill="none" stroke="var(--ember-300)" strokeWidth="1.2" />
            <polyline points={`${p.x},${p.y} ${L ? lx + 20 : lx - 20},${ty} ${lx},${ty}`} fill="none" stroke="var(--stone)" strokeWidth="1" />
            <text x={L ? lx - 8 : lx + 8} y={ty + 5} textAnchor={L ? "end" : "start"} className="font-mono" fontSize="21" fill="var(--c-ink)" letterSpacing=".02em">
              {labels?.[i] ?? ""}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
