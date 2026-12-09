"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { InstrumentArt } from "@/components/InstrumentArt";
import { playNote } from "@/lib/sound";
import { STAGE_ART } from "@/lib/media";
import type { Instrument, InstrumentSlug } from "@/types";

const PLAYABLE: InstrumentSlug[] = ["piano", "guitar", "tar", "kamancha"];
const PENTA_STEPS = [0, 2, 4, 7, 9, 12];

const STRINGS: Record<string, { freqs: number[]; pairs?: boolean; width: number[] }> = {
  guitar: { freqs: [82.41, 110, 146.83, 196, 246.94, 329.63], width: [2.6, 2.2, 1.9, 1.5, 1.2, 1] },
  tar: { freqs: [130.81, 196, 261.63], pairs: true, width: [1.4, 1.2, 1] },
  kamancha: { freqs: [220, 293.66, 329.63, 440], width: [2, 1.7, 1.4, 1.1] },
};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

type Burst = { id: number; x: number; y: number; glyph: string };

export function PlayFirstNote({ instruments }: { instruments: Instrument[] }) {
  const { t, lang, sound, setSound, setChosen, goToForm, reducedMotion } = useSite();
  const sec = useRef<HTMLElement>(null);
  const [p, setP] = useState(1);
  const [pin, setPin] = useState(false);
  const [inst, setInst] = useState<InstrumentSlug>("tar");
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
    return lang === "az" && i ? i.name : t.instrumentText[s].name;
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
              {PLAYABLE.map((s) => (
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
                <span className="mono-label text-ink/70">FIG. {String(sort).padStart(2, "0")} — {nameOf(inst).toUpperCase()}</span>
                <span className="mono-label"><span className="text-num">{t.play.stages[stage].slice(0, 2)}</span><span className="text-ink/70">{t.play.stages[stage].slice(2)}</span></span>
              </div>
              <div className="relative h-[min(58vh,520px)] min-h-[380px]">
                {/* Not xətləri yaranır */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden>
                  {[0, 1, 2, 3, 4].map((l) => (
                    <path key={l} d={`M0,${150 + l * 22} C150,${130 + l * 22} 300,${175 + l * 22} 600,${145 + l * 22}`} fill="none" stroke="var(--ash)" strokeOpacity=".35" strokeWidth="1" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - staffP} style={{ transition: "stroke-dashoffset .2s linear" }} />
                  ))}
                </svg>
                {/* Solğun alət */}
                {STAGE_ART[inst] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={inst} src={STAGE_ART[inst]} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.25 + drawP * 0.45, transform: `scale(${1.08 - drawP * 0.06})`, transition: "opacity .4s, transform .4s", animation: "fadein 1s var(--ease-soft)" }} />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center opacity-[.14] pointer-events-none" aria-hidden>
                    <InstrumentArt key={inst} slug={inst} draw={drawP} className="h-[92%] w-auto" />
                  </div>
                )}
                {inst === "piano"
                  ? <PianoKeys onNote={onNote} soundOn={sound} />
                  : <StringPanel key={inst} slug={inst} tension={tension} onNote={onNote} soundOn={sound} />}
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

/* ---------- Simlər (şaquli — mobil scroll-a mane olmur) ---------- */
function StringPanel({ slug, tension, onNote, soundOn }: { slug: InstrumentSlug; tension: number; onNote: (x: number, y: number) => void; soundOn: boolean }) {
  const cfg = STRINGS[slug];
  const box = useRef<HTMLDivElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const vib = useRef(cfg.freqs.map(() => ({ amp: 0, ph: 0, at: 0.5 })));
  const prev = useRef<{ x: number; y: number } | null>(null);
  const down = useRef(false);
  const tRef = useRef(tension);
  tRef.current = tension;
  const W = 600, H = 400;
  const n = cfg.freqs.length;
  const xs = useMemo(() => cfg.freqs.map((_, i) => W * (0.2 + (0.6 * i) / Math.max(1, n - 1))), [cfg, n]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      vib.current.forEach((v, i) => {
        v.ph += 0.9;
        v.amp *= 0.93;
        const sag = (1 - tRef.current) * 34;
        const off = v.amp * Math.sin(v.ph) + sag;
        const x = xs[i];
        const cy = 30 + v.at * (H - 60);
        const d = `M${x},30 Q${x + off * 2},${cy} ${x},${H - 30}`;
        paths.current[i * 2]?.setAttribute("d", d);
        paths.current[i * 2 + 1]?.setAttribute("d", `M${x + 5},30 Q${x + 5 + off * 2},${cy} ${x + 5},${H - 30}`);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [xs]);

  const pluck = (i: number, yRel: number, vel: number, px: number, py: number) => {
    const v = vib.current[i];
    v.amp = 10 + vel * 12; v.ph = 0; v.at = clamp(yRel, 0.1, 0.9);
    const fret = PENTA_STEPS[Math.min(PENTA_STEPS.length - 1, Math.floor((1 - yRel) * PENTA_STEPS.length))];
    if (soundOn) playNote(slug, cfg.freqs[i] * Math.pow(2, fret / 12), 0.5 + vel * 0.5);
    onNote(px, py);
  };

  const toLocal = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, px: e.clientX - r.left, py: e.clientY - r.top };
  };

  const onDown = (e: React.PointerEvent) => {
    down.current = true;
    const l = toLocal(e);
    prev.current = l;
    // klik — ən yaxın sim
    let best = -1, bd = 22;
    xs.forEach((x, i) => { const d = Math.abs(x - l.x); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) pluck(best, l.y / H, 0.6, l.px, l.py);
  };
  const onMove = (e: React.PointerEvent) => {
    const l = toLocal(e);
    const pr = prev.current;
    if (pr && (down.current || e.pointerType !== "mouse")) {
      xs.forEach((x, i) => {
        if ((pr.x - x) * (l.x - x) < 0) {
          const vel = clamp(Math.abs(l.x - pr.x) / 40);
          pluck(i, l.y / H, vel, l.px, l.py);
        }
      });
    }
    prev.current = l;
  };
  const onUp = () => { down.current = false; prev.current = null; };

  return (
    <div
      ref={box}
      className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
      style={{ touchAction: "pan-y" }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
      role="application"
      aria-label={slug}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full h-full" aria-hidden>
        <line x1={xs[0] - 30} x2={xs[n - 1] + 36} y1={30} y2={30} stroke="var(--ash)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <line x1={xs[0] - 30} x2={xs[n - 1] + 36} y1={H - 30} y2={H - 30} stroke="var(--ash)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        {cfg.freqs.map((_, i) => (
          <g key={i}>
            <path ref={(el) => { paths.current[i * 2] = el; }} d={`M${xs[i]},30 L${xs[i]},${H - 30}`} fill="none" stroke="var(--c-ink)" strokeWidth={cfg.width[i]} vectorEffect="non-scaling-stroke" />
            {cfg.pairs ? <path ref={(el) => { paths.current[i * 2 + 1] = el; }} d={`M${xs[i] + 5},30 L${xs[i] + 5},${H - 30}`} fill="none" stroke="var(--c-ink)" strokeWidth={cfg.width[i]} vectorEffect="non-scaling-stroke" /> : null}
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ---------- Piano ---------- */
const WHITE = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
const BLACK: { after: number; f: number }[] = [
  { after: 0, f: 277.18 }, { after: 1, f: 311.13 }, { after: 3, f: 369.99 }, { after: 4, f: 415.3 }, { after: 5, f: 466.16 },
];

function PianoKeys({ onNote, soundOn }: { onNote: (x: number, y: number) => void; soundOn: boolean }) {
  const [pressed, setPressed] = useState<string | null>(null);
  const down = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const press = (id: string, f: number, e: React.PointerEvent) => {
    if (soundOn) playNote("piano", f);
    setPressed(id);
    setTimeout(() => setPressed((p) => (p === id ? null : p)), 260);
    const r = box.current!.getBoundingClientRect();
    onNote(e.clientX - r.left, e.clientY - r.top - 40);
  };
  return (
    <div ref={box} className="absolute inset-x-5 md:inset-x-10 bottom-8 top-[34%] select-none" onPointerUp={() => (down.current = false)} onPointerLeave={() => (down.current = false)}>
      <div className="relative h-full flex gap-[3px]">
        {WHITE.map((f, i) => (
          <button
            key={i}
            type="button"
            aria-label={`C${i}`}
            onPointerDown={(e) => { down.current = true; press(`w${i}`, f, e); }}
            onPointerEnter={(e) => { if (down.current) press(`w${i}`, f, e); }}
            className="relative flex-1 rounded-b-[14px] rounded-t-[4px] border border-[var(--stone)] transition-all duration-150"
            style={{ background: pressed === `w${i}` ? "var(--ember-300)" : "var(--paper)", boxShadow: pressed === `w${i}` ? "inset 0 -2px 0 rgb(var(--rgb-graphite)/.1), 0 0 30px rgb(var(--rgb-ember-300)/.7)" : "inset 0 -8px 0 rgb(var(--rgb-graphite)/.08), 0 8px 20px -12px rgb(var(--rgb-graphite)/.6)", transform: pressed === `w${i}` ? "translateY(3px)" : "none" }}
          />
        ))}
        {BLACK.map((b, i) => (
          <button
            key={`b${i}`}
            type="button"
            aria-label={`#${i}`}
            onPointerDown={(e) => { down.current = true; press(`b${i}`, b.f, e); }}
            onPointerEnter={(e) => { if (down.current) press(`b${i}`, b.f, e); }}
            className="absolute top-0 h-[60%] rounded-b-[10px] transition-all duration-150 z-10"
            style={{ left: `calc(${((b.after + 1) / WHITE.length) * 100}% - 4.2%)`, width: "7%", background: pressed === `b${i}` ? "var(--ember-500)" : "var(--graphite)", boxShadow: "0 10px 18px -8px rgb(var(--rgb-graphite)/.6)" }}
          />
        ))}
      </div>
    </div>
  );
}
