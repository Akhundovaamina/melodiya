"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { playNote } from "@/lib/sound";
import type { Instrument, InstrumentSlug } from "@/types";
import { instText } from "@/lib/inst";

// Səsi və səhnəsi hazır olan alətlər; saytda yalnız admində "Saytda göstər" olanlar çıxır
const PLAYABLE: InstrumentSlug[] = ["piano", "guitar", "tar", "kamancha"];
const PENTA_STEPS = [0, 2, 4, 7, 9, 12];

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

type Burst = { id: number; x: number; y: number; glyph: string };

export function PlayFirstNote({ instruments }: { instruments: Instrument[] }) {
  const { t, lang, sound, setSound, setChosen, goToForm, reducedMotion } = useSite();
  const sec = useRef<HTMLElement>(null);
  const [p, setP] = useState(1);
  const [pin, setPin] = useState(false);
  const playable = PLAYABLE.filter((s) => instruments.some((i) => i.slug === s));
  const [inst, setInst] = useState<InstrumentSlug>(playable.includes("tar") ? "tar" : playable[0] ?? "tar");
  const [count, setCount] = useState(0);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [liked, setLiked] = useState(false);
  const [touch, setTouch] = useState(false);
  const burstId = useRef(0);

  // Pinned scroll yalnız desktop-da
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px) and (hover: hover)");
    const apply = () => setPin(mq.matches && !reducedMotion);
    apply();
    setTouch(!window.matchMedia("(hover: hover)").matches);
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [reducedMotion]);

  useEffect(() => {
    if (!pin) { setP(1); return; }
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = sec.current; if (!el) return;
        const r = el.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        setP(clamp(-r.top / (total * 0.7)));
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [pin]);

  const stage = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
  const drawP = clamp(p / 0.4);
  const tension = clamp((p - 0.3) / 0.38);
  const staffP = clamp((p - 0.15) / 0.5);

  const onNote = useCallback((x: number, y: number) => {
    const id = ++burstId.current;
    const glyph = ["♪", "♩", "♫", "♬"][id % 4];
    setBursts((b) => [...b.slice(-10), { id, x, y, glyph }]);
    setTimeout(() => setBursts((b) => b.filter((q) => q.id !== id)), 1400);
    setCount((c) => c + 1);
  }, []);

  const done = count >= 3;
  const nameOf = (s: InstrumentSlug) => {
    const i = instruments.find((q) => q.slug === s);
    return instText(t, lang, i ?? { slug: s }).name;
  };
  const sort = instruments.find((q) => q.slug === inst)?.sort ?? 0;

  const like = () => {
    setChosen(inst);
    setLiked(true);
    setTimeout(() => goToForm({ instrument: inst, source: "play" }), 700);
  };

  return (
    <section id="play" ref={sec} className="theme-dark relative bg-cream" style={{ height: pin ? "230vh" : undefined }} aria-labelledby="play-title">
      <div className={`${pin ? "sticky top-0 h-[100svh]" : ""} overflow-hidden`}>
        <div className="mx-auto max-w-[1360px] h-full px-5 md:px-10 py-24 md:py-0 grid md:grid-cols-[0.9fr_1.1fr] gap-10 md:gap-16 items-center">
          {/* Sol: başlıq və idarə */}
          <div>
            <p className="mono-label text-ink/70">{t.play.label}</p>
            <h2 id="play-title" className="mt-6 font-display text-[clamp(48px,6.4vw,96px)] leading-[0.95]">
              {t.play.title} <em className="italic">{t.play.titleB}</em>
            </h2>

            {/* Mərhələ etiketləri */}
            <ol className="mt-8 flex flex-wrap gap-x-5 gap-y-2" aria-label="stages">
              {t.play.stages.map((s, i) => (
                <li key={s} className={`font-mono text-[13px] tracking-[.06em] uppercase transition-all duration-700 ${i === stage ? "text-ink" : "text-ink/35"}`}>
                  <span className={i === stage ? "text-num" : ""}>{s.slice(0, 2)}</span>{s.slice(2)}
                </li>
              ))}
            </ol>

            <p className="mt-10 mono-label text-ink/70">{t.play.choose}</p>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={t.play.choose}>
              {playable.map((s) => (
                <button key={s} type="button" role="radio" aria-checked={inst === s} onClick={() => { setInst(s); setLiked(false); }} className="chip">
                  {nameOf(s)}
                </button>
              ))}
            </div>

            {/* Cəsarət göstəricisi */}
            <div className="mt-10 max-w-[420px]">
              <div className="flex items-center justify-between mono-label text-ink/70">
                <span>{t.play.courage}</span>
                <span className="font-mono"><span className="text-num">{Math.min(count, 3)}</span> / 3</span>
              </div>
              <div className="mt-3 h-[6px] rounded-full bg-ink/10 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={3} aria-valuenow={Math.min(count, 3)} aria-label={t.play.courage}>
                <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.min(1, count / 3) * 100}%`, background: "linear-gradient(90deg, var(--ember-300), var(--ember-500))", transitionTimingFunction: "var(--ease-soft)" }} />
              </div>
            </div>

            <div className="mt-8 min-h-[120px]" aria-live="polite">
              {done ? (
                <div className="reveal is-in">
                  <p className="font-display italic text-[34px] leading-tight">{liked ? t.play.chosen : t.play.done}</p>
                  {!liked && (
                    <button type="button" className="btn btn-primary mt-5" onClick={like}>
                      {t.play.like} <span aria-hidden>♪</span>
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-ink/70 text-[17px]">{inst === "piano" ? t.play.hintPiano : touch ? t.play.hintStringTouch : t.play.hintString}</p>
              )}
              {!sound && (
                <button type="button" onClick={() => setSound(true)} className="mt-5 inline-flex items-center gap-2 rounded-full bg-beige px-4 h-11 text-[15px] border border-ink/10 hover:border-ink/40 transition-colors">
                  {t.play.soundHint}
                </button>
              )}
            </div>
          </div>

          {/* Sağ: səhnə */}
          <div className="relative">
            <div className="relative rounded-[var(--radius-lg)] bg-graphite overflow-hidden border border-ink/[.08]" style={{ boxShadow: "0 40px 80px -40px rgb(var(--rgb-graphite) / .9)" }}>
              <div className="flex items-center justify-between px-5 md:px-7 py-4 border-b border-ink/10">
                <span className="mono-label text-ink/70">FIG. {String(sort).padStart(2, "0")} — {nameOf(inst).toLocaleUpperCase(lang === "az" ? "az" : lang)}</span>
                <span className="mono-label"><span className="text-num">{t.play.stages[stage].slice(0, 2)}</span><span className="text-ink/70">{t.play.stages[stage].slice(2)}</span></span>
              </div>
              <div className="relative h-[min(58vh,520px)] min-h-[380px]">
                {/* Not xətləri yaranır — fon, 18% */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden>
                  {[0, 1, 2, 3, 4].map((l) => (
                    <path key={l} d={`M0,${150 + l * 22} C150,${130 + l * 22} 300,${175 + l * 22} 600,${145 + l * 22}`} fill="none" stroke="var(--ash)" strokeOpacity=".18" strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - staffP} style={{ transition: "stroke-dashoffset .2s linear" }} />
                  ))}
                </svg>
                <Stage key={inst} slug={inst} reveal={drawP} tension={tension} onNote={onNote} soundOn={sound} alt={t.play.alt[inst]} />
                {bursts.map((b) => (
                  <span key={b.id} className="pointer-events-none absolute font-display text-[34px] text-num" style={{ left: b.x, top: b.y, animation: "rise 1.4s var(--ease-soft) forwards", textShadow: "0 0 18px var(--ember-300)" }} aria-hidden>{b.glyph}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Səhnə: alət + yalnız alətin üzərindəki simlər/klavişlər ----------
   Bütün koordinatlar şəklin öz ölçüsündədir (1100×825). SVG "slice" + şəkil "object-cover"
   eyni şəkildə kəsilir, ona görə simlər həmişə alətin qolunun üstündə qalır. */
const VW = 1100, VH = 825;

type StringCfg = { xs: number[]; y1: number; y2: number; freqs: number[]; pair?: number };
const STAGE_STRINGS: Record<string, StringCfg> = {
  tar: { xs: [544.5, 550, 555.5], y1: 205, y2: 652, freqs: [130.81, 196, 261.63], pair: 2.2 },
  kamancha: { xs: [545, 548.4, 551.8, 555.2], y1: 232, y2: 566, freqs: [220, 293.66, 329.63, 440] },
  guitar: { xs: [542.3, 545.4, 548.5, 551.5, 554.6, 557.7], y1: 155, y2: 618, freqs: [82.41, 110, 146.83, 196, 246.94, 329.63] },
};
const STAGE_IMG: Partial<Record<InstrumentSlug, string>> = { piano: "/stage/piano-v2.webp", tar: "/stage/tar-v2.webp", kamancha: "/stage/kamancha-v2.webp" };

function Stage({ slug, reveal, tension, onNote, soundOn, alt }: { slug: InstrumentSlug; reveal: number; tension: number; onNote: (x: number, y: number) => void; soundOn: boolean; alt: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const img = STAGE_IMG[slug];
  const toLocal = (e: React.PointerEvent) => {
    const el = svg.current!;
    const pt = el.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const v = pt.matrixTransform(el.getScreenCTM()!.inverse());
    const r = el.getBoundingClientRect();
    return { x: v.x, y: v.y, px: e.clientX - r.left, py: e.clientY - r.top };
  };
  return (
    <div className="absolute inset-0" style={{ opacity: 0.35 + reveal * 0.65, transition: "opacity .4s" }}>
      {img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt={alt} className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none" style={{ animation: "fadein 1s var(--ease-soft)" }} draggable={false} />
      )}
      {/* Alətin arxasında yumşaq köz işıltısı (şəklin üstündə "screen" ilə — qaranlıq fonu işıqlandırır, xətləri örtmür) */}
      <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(34% 44% at 50% 52%, rgb(var(--rgb-ember-700) / .25), transparent 72%)", mixBlendMode: "screen" }} />
      <svg ref={svg} viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" role={img ? undefined : "img"} aria-label={img ? undefined : alt}>
        <defs>
          <filter id="stage-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {slug === "guitar" && <GuitarArt />}
        {slug === "piano"
          ? <PianoKeys onNote={onNote} soundOn={soundOn} />
          : <Strings cfg={STAGE_STRINGS[slug]} slug={slug} tension={tension} onNote={onNote} soundOn={soundOn} toLocal={toLocal} />}
      </svg>
    </div>
  );
}

/** Gitara üçün raster yoxdur — eyni üslubda xətt rəsmi (köz rəngli kontur, sönük blueprint fon) */
function GuitarArt() {
  const L = { fill: "none", stroke: "var(--ember-500)", strokeOpacity: 0.72, strokeWidth: 1.1, vectorEffect: "non-scaling-stroke" as const, strokeLinejoin: "round" as const };
  const B = { fill: "none", stroke: "var(--ash)", strokeOpacity: 0.18, strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };
  const fr: number[] = [];
  for (let i = 0; i < 13; i++) fr.push(108 + (252 - 108) * (1 - Math.pow(1 - i / 13, 1.35)));
  return (
    <g aria-hidden>
      {/* blueprint: ölçü xətləri, 18% */}
      <line x1="40" x2="1060" y1="70" y2="70" {...B} /><line x1="40" x2="1060" y1="760" y2="760" {...B} />
      <line x1="400" x2="400" y1="440" y2="700" {...B} strokeDasharray="4 6" /><line x1="700" x2="700" y1="440" y2="700" {...B} strokeDasharray="4 6" />
      <line x1="420" x2="680" y1="735" y2="735" {...B} /><line x1="740" x2="740" y1="120" y2="230" {...B} />
      <line x1="550" x2="550" y1="40" y2="790" {...B} strokeDasharray="2 8" />
      <g transform="translate(314 120) scale(1.18)" filter="url(#stage-glow)">
        <path d="M184,20 L216,20 L212,96 L188,96 Z" {...L} />
        {[34, 54, 74].map((y) => <g key={y}><circle cx="176" cy={y} r="4.5" {...L} /><circle cx="224" cy={y} r="4.5" {...L} /></g>)}
        <rect x="190" y="96" width="20" height="160" {...L} />
        {fr.map((y, i) => <line key={i} x1="190" x2="210" y1={y} y2={y} {...L} strokeWidth={0.8} strokeOpacity={0.7} />)}
        <path d="M200,250 C250,250 262,280 255,310 C250,332 240,338 245,350 C292,370 294,472 200,482 C106,472 108,370 155,350 C160,338 150,332 145,310 C138,280 150,250 200,250Z" {...L} />
        <path d="M200,258 C244,258 254,284 248,310 C244,330 234,338 238,352 C282,372 284,466 200,474 C116,466 118,372 162,352 C166,338 156,330 152,310 C146,284 156,258 200,258Z" {...L} strokeOpacity={0.45} strokeWidth={0.8} />
        <circle cx="200" cy="330" r="26" {...L} /><circle cx="200" cy="330" r="31" {...L} strokeOpacity={0.5} strokeWidth={0.8} />
        <rect x="176" y="418" width="48" height="10" rx="3" {...L} />
      </g>
    </g>
  );
}

function Strings({ cfg, slug, tension, onNote, soundOn, toLocal }: {
  cfg: StringCfg; slug: InstrumentSlug; tension: number; onNote: (x: number, y: number) => void; soundOn: boolean;
  toLocal: (e: React.PointerEvent) => { x: number; y: number; px: number; py: number };
}) {
  const base = useRef<(SVGPathElement | null)[]>([]);
  const glow = useRef<(SVGPathElement | null)[]>([]);
  const vib = useRef(cfg.xs.map(() => ({ amp: 0, ph: 0, at: 0.5, lit: 0 })));
  const prev = useRef<{ x: number; y: number } | null>(null);
  const down = useRef(false);
  const tRef = useRef(tension);
  tRef.current = tension;
  const pair = cfg.pair ?? 0;
  const copies = pair ? [0, pair] : [0];
  const span = cfg.y2 - cfg.y1;

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      vib.current.forEach((v, i) => {
        v.ph += 0.9; v.amp *= 0.93; v.lit *= 0.955;
        const sag = (1 - tRef.current) * 4;
        const off = v.amp * Math.sin(v.ph) + sag;
        const cy = cfg.y1 + v.at * span;
        (pair ? [0, pair] : [0]).forEach((dx, c) => {
          const x = cfg.xs[i] + dx;
          const d = `M${x},${cfg.y1} Q${x + off * 2},${cy} ${x},${cfg.y2}`;
          base.current[i * 2 + c]?.setAttribute("d", d);
          const g = glow.current[i * 2 + c];
          if (g) { g.setAttribute("d", d); g.setAttribute("stroke-opacity", v.lit.toFixed(3)); }
        });
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cfg, span, pair]);

  const pluck = (i: number, yRel: number, vel: number, px: number, py: number) => {
    const v = vib.current[i];
    v.amp = 2.5 + vel * 3.5; v.ph = 0; v.at = clamp(yRel, 0.1, 0.9); v.lit = 1;
    const fret = PENTA_STEPS[Math.min(PENTA_STEPS.length - 1, Math.floor((1 - yRel) * PENTA_STEPS.length))];
    if (soundOn) playNote(slug, cfg.freqs[i] * Math.pow(2, fret / 12), 0.5 + vel * 0.5);
    onNote(px, py);
  };
  const onStrings = (y: number) => y >= cfg.y1 - 10 && y <= cfg.y2 + 10;

  const onDown = (e: React.PointerEvent) => {
    down.current = true;
    const l = toLocal(e);
    prev.current = l;
    if (!onStrings(l.y)) return;
    let best = -1, bd = 16;
    cfg.xs.forEach((x, i) => { const d = Math.abs(x - l.x); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) pluck(best, (l.y - cfg.y1) / span, 0.6, l.px, l.py);
  };
  const onMove = (e: React.PointerEvent) => {
    const l = toLocal(e);
    const pr = prev.current;
    if (pr && (down.current || e.pointerType !== "mouse") && onStrings(l.y)) {
      cfg.xs.forEach((x, i) => {
        if ((pr.x - x) * (l.x - x) < 0) pluck(i, (l.y - cfg.y1) / span, clamp(Math.abs(l.x - pr.x) / 12), l.px, l.py);
      });
    }
    prev.current = l;
  };
  const onUp = () => { down.current = false; prev.current = null; };
  const x0 = cfg.xs[0] - 40, x1 = cfg.xs[cfg.xs.length - 1] + 40;

  return (
    <g>
      {/* Toxunma sahəsi yalnız simlərin ətrafındadır — səhnənin qalanı mobil scroll-a mane olmur */}
      <rect
        x={x0} y={cfg.y1 - 20} width={x1 - x0} height={span + 40} fill="transparent"
        className="cursor-grab active:cursor-grabbing" style={{ touchAction: "pan-y" }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={onUp}
      />
      <g pointerEvents="none">
        {cfg.xs.map((x, i) => copies.map((dx, c) => (
          <g key={`${i}-${c}`}>
            <path ref={(el) => { base.current[i * 2 + c] = el; }} d={`M${x + dx},${cfg.y1} L${x + dx},${cfg.y2}`} fill="none" stroke="var(--stone)" strokeOpacity=".45" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path ref={(el) => { glow.current[i * 2 + c] = el; }} d={`M${x + dx},${cfg.y1} L${x + dx},${cfg.y2}`} fill="none" stroke="var(--ember-300)" strokeOpacity="0" strokeWidth="1.4" vectorEffect="non-scaling-stroke" filter="url(#stage-glow)" />
          </g>
        )))}
      </g>
    </g>
  );
}

/* ---------- Piano: şəkildəki klaviaturanın yerində ---------- */
const KB = { x: 348, y: 632, w: 394, h: 50 };
const WHITE = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25];
const BLACK: { after: number; f: number }[] = [
  { after: 0, f: 277.18 }, { after: 1, f: 311.13 }, { after: 3, f: 369.99 }, { after: 4, f: 415.3 }, { after: 5, f: 466.16 }, { after: 7, f: 554.37 }, { after: 8, f: 622.25 },
];

function PianoKeys({ onNote, soundOn }: { onNote: (x: number, y: number) => void; soundOn: boolean }) {
  const [lit, setLit] = useState<Record<string, number>>({});
  const down = useRef(false);
  const kw = KB.w / WHITE.length;
  const press = (id: string, f: number, e: React.PointerEvent) => {
    if (soundOn) playNote("piano", f);
    const stamp = Date.now();
    setLit((l) => ({ ...l, [id]: stamp }));
    setTimeout(() => setLit((l) => (l[id] === stamp ? { ...l, [id]: 0 } : l)), 180);
    const r = (e.currentTarget as SVGElement).ownerSVGElement!.getBoundingClientRect();
    onNote(e.clientX - r.left, e.clientY - r.top - 40);
  };
  const keyProps = (id: string, f: number) => ({
    onPointerDown: (e: React.PointerEvent) => { down.current = true; (e.target as Element).releasePointerCapture?.(e.pointerId); press(id, f, e); },
    onPointerEnter: (e: React.PointerEvent) => { if (down.current) press(id, f, e); },
    style: { cursor: "pointer", transition: "fill-opacity .6s ease-out, stroke .6s ease-out" },
  });
  return (
    <g onPointerUp={() => (down.current = false)} onPointerLeave={() => (down.current = false)}>
      {/* şəkildəki kiçik klaviaturanın üstünü örtürük, öz klavişlərimizi çəkirik */}
      <rect x={KB.x - 6} y={KB.y - 6} width={KB.w + 12} height={KB.h + 10} fill="var(--graphite)" />
      {WHITE.map((f, i) => {
        const on = !!lit[`w${i}`];
        return <rect key={i} x={KB.x + i * kw} y={KB.y} width={kw - 2} height={KB.h} rx="2" fill="var(--ember-300)" fillOpacity={on ? 0.9 : 0.03} stroke={on ? "var(--ember-300)" : "var(--stone)"} strokeOpacity={on ? 1 : 0.45} strokeWidth="1" vectorEffect="non-scaling-stroke" filter={on ? "url(#stage-glow)" : undefined} aria-hidden {...keyProps(`w${i}`, f)} />;
      })}
      {BLACK.map((b, i) => {
        const on = !!lit[`b${i}`];
        return <rect key={`b${i}`} x={KB.x + (b.after + 1) * kw - kw * 0.32} y={KB.y} width={kw * 0.6} height={KB.h * 0.6} rx="1.5" fill={on ? "var(--ember-300)" : "var(--stone)"} fillOpacity={on ? 0.95 : 0.3} stroke="var(--stone)" strokeOpacity=".45" strokeWidth="1" vectorEffect="non-scaling-stroke" filter={on ? "url(#stage-glow)" : undefined} aria-hidden {...keyProps(`b${i}`, b.f)} />;
      })}
    </g>
  );
}
