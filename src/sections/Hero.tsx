"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { Sparkle } from "@/components/ui";
import { playNote, PENTA } from "@/lib/sound";
import type { Instrument } from "@/types";
import { instText } from "@/lib/inst";

/* ---------------- Vinil ---------------- */
function grooves() {
  // Yivlər — incə səs dalğası kimi
  const out: string[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let r = 92; r <= 292; r += 5.5) {
    const amp = 0.6 + rnd() * 1.8;
    const f1 = 18 + Math.floor(rnd() * 40);
    const f2 = 5 + Math.floor(rnd() * 9);
    const ph = rnd() * Math.PI * 2;
    let d = "";
    for (let i = 0; i <= 240; i++) {
      const a = (i / 240) * Math.PI * 2;
      const rr = r + Math.sin(a * f1 + ph) * amp * (0.5 + 0.5 * Math.sin(a * f2));
      const x = 300 + Math.cos(a) * rr;
      const y = 300 + Math.sin(a) * rr;
      d += `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
    }
    out.push(d + "Z");
  }
  return out;
}

const LABEL_TEXT_DARK = new Set(["kamancha", "violin", "nagara"]);

function Vinyl({ label, sub, slug }: { label: string; sub: string; slug: string | null }) {
  const { reducedMotion } = useSite();
  const ref = useRef<SVGGElement>(null);
  const hover = useRef(false);
  const paths = useMemo(grooves, []);
  const labelFill = slug ? `var(--inst-${slug})` : "var(--ember-500)";
  const labelInk = slug && LABEL_TEXT_DARK.has(slug) ? "var(--paper)" : "var(--graphite)";

  useEffect(() => {
    if (reducedMotion) return;
    let a = 0, speed = 18, raf = 0, last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = hover.current ? 48 : 18; // 1 dövrə ≈ 20 san
      speed += (target - speed) * 0.03;
      a = (a + speed * dt) % 360;
      ref.current?.setAttribute("transform", `rotate(${a.toFixed(2)} 300 300)`);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  return (
    <svg viewBox="0 0 600 600" className="w-full h-full overflow-visible" style={{ filter: "drop-shadow(0 40px 60px rgb(var(--rgb-graphite) / .6))" }} onPointerEnter={() => (hover.current = true)} onPointerLeave={() => (hover.current = false)} role="img" aria-label={`${sub} ${label}`}>
      <defs>
        <radialGradient id="vg" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="var(--paper)" stopOpacity=".07" />
          <stop offset=".6" stopColor="var(--paper)" stopOpacity=".015" />
          <stop offset="1" stopColor="var(--paper)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--ember-300)" stopOpacity="0" />
          <stop offset=".45" stopColor="var(--ember-300)" stopOpacity=".12" />
          <stop offset=".55" stopColor="var(--ember-300)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="300" cy="300" r="298" fill="var(--graphite-2)" />
      <circle cx="300" cy="300" r="298" fill="url(#vg)" />
      <g ref={ref}>
        {paths.map((d, i) => <path key={i} d={d} fill="none" stroke="var(--paper)" strokeOpacity={0.04 + (i % 5) * 0.016} strokeWidth={0.7} />)}
        <g>
          <circle cx="300" cy="300" r="84" style={{ fill: labelFill, transition: "fill 1.4s var(--ease-soft)" }} stroke={slug === "piano" ? "var(--inst-piano-edge)" : "none"} strokeWidth="2" />
          <circle cx="300" cy="300" r="76" fill="none" stroke={labelInk} strokeOpacity=".25" strokeWidth="1" />
          <path id="labelArc" d="M300,300 m-60,0 a60,60 0 1,1 120,0" fill="none" />
          <text fontSize="13" letterSpacing="3" className="font-mono" style={{ fill: labelInk, transition: "fill 1.4s" }}>
            <textPath href="#labelArc" startOffset="50%" textAnchor="middle">{sub}</textPath>
          </text>
          <text x="300" y="322" textAnchor="middle" className="font-display" fontSize="30" style={{ fill: labelInk, transition: "fill 1.4s" }} fontStyle="italic">{label}</text>
          <circle cx="300" cy="300" r="5" fill="var(--graphite)" />
        </g>
      </g>
      <circle cx="300" cy="300" r="298" fill="url(#sheen)" pointerEvents="none" />
    </svg>
  );
}

/* ---------------- Not xətləri və notlar (canvas) ---------------- */
type Note = { x: number; step: number; kind: 0 | 1 | 2; ox: number; oy: number; glow: number; pulse: number; speed: number };

function useStaff(hostRef: React.RefObject<HTMLElement | null>, canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const { reducedMotion, sound } = useSite();
  const soundRef = useRef(sound);
  soundRef.current = sound;

  useEffect(() => {
    const host = hostRef.current, cv = canvasRef.current;
    if (!host || !cv) return;
    const ctx = cv.getContext("2d")!;
    let W = 0, H = 0, dpr = 1, raf = 0, last = performance.now(), time = 0;
    const mouse = { x: -9999, y: -9999 };
    let notes: Note[] = [];
    const css = getComputedStyle(host);
    const ink = css.getPropertyValue("--rgb-ink").trim().split(" ").join(",");
    const brass = css.getPropertyValue("--rgb-brass").trim().split(" ").join(",");
    const peach = css.getPropertyValue("--rgb-peach").trim().split(" ").join(",");

    const staffBase = () => (W < 768 ? H * 0.74 : H * 0.66);
    const gap = () => (W < 768 ? 13 : 17);

    function resize() {
      const r = host!.getBoundingClientRect();
      W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
      cv!.width = W * dpr; cv!.height = H * dpr;
      cv!.style.width = W + "px"; cv!.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = W < 768 ? 7 : 15;
      notes = Array.from({ length: count }, (_, i) => ({
        x: (i / count) * (W + 200) - 100 + Math.random() * 40,
        step: Math.floor(Math.random() * 9),
        kind: (i % 3) as 0 | 1 | 2,
        ox: 0, oy: 0, glow: 0, pulse: 0,
        speed: 14 + Math.random() * 10,
      }));
    }
    const yAt = (x: number, line: number) => staffBase() + (line - 2) * gap() + Math.sin(x * 0.0036 + time * 0.35) * 14 + Math.sin(x * 0.0011 - time * 0.2) * 10;
    const noteY = (n: Note) => yAt(n.x, 0) + (4 - n.step * 0.5) * gap();

    function drawNote(x: number, y: number, n: Note) {
      const g = n.glow;
      const a = 0.13 + g * 0.6;
      const col = g > 0.02 ? `rgba(${peach},${Math.min(1, 0.35 + g)})` : `rgba(${ink},${a})`;
      ctx.save();
      if (g > 0.02) { ctx.shadowColor = `rgba(${peach},${g})`; ctx.shadowBlur = 24 * g; }
      ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.6;
      const s = 1 + n.pulse * 0.35;
      ctx.translate(x, y); ctx.scale(s, s);
      ctx.beginPath(); ctx.ellipse(0, 0, 7.2, 5, -0.35, 0, Math.PI * 2);
      if (n.kind === 2) ctx.stroke(); else ctx.fill();
      ctx.beginPath(); ctx.moveTo(6.6, -1.5); ctx.lineTo(6.6, -36); ctx.stroke();
      if (n.kind === 1) { ctx.beginPath(); ctx.moveTo(6.6, -36); ctx.quadraticCurveTo(17, -26, 13, -14); ctx.stroke(); }
      ctx.restore();
    }

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reducedMotion) time += dt;
      ctx.clearRect(0, 0, W, H);
      // 5 pirinc xətt
      ctx.lineWidth = 1;
      for (let l = 0; l < 5; l++) {
        ctx.strokeStyle = `rgba(${brass},${1 - Math.abs(l - 2) * 0.12})`;
        ctx.beginPath();
        for (let x = -10; x <= W + 10; x += 12) { const y = yAt(x, l); x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.stroke();
      }
      for (const n of notes) {
        if (!reducedMotion) n.x -= n.speed * dt;
        if (n.x < -60) { n.x = W + 40 + Math.random() * 120; n.step = Math.floor(Math.random() * 9); }
        const bx = n.x, by = noteY(n);
        const dx = bx - mouse.x, dy = by - mouse.y;
        const dist = Math.hypot(dx, dy);
        const R = 150;
        let tx = 0, ty = 0, tg = 0;
        if (dist < R) {
          const f = (1 - dist / R);
          tx = (dx / (dist || 1)) * f * 46; ty = (dy / (dist || 1)) * f * 46; tg = f;
        }
        n.ox += (tx - n.ox) * 0.08; n.oy += (ty - n.oy) * 0.08;
        n.glow += (Math.max(tg, n.pulse) - n.glow) * 0.1;
        n.pulse *= 0.94;
        drawNote(bx + n.ox, by + n.oy, n);
      }
      raf = requestAnimationFrame(frame);
    }

    function onMove(e: PointerEvent) {
      const r = host!.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }
    function onLeave() { mouse.x = mouse.y = -9999; }
    function onClick(e: MouseEvent) {
      if ((e.target as HTMLElement).closest("a,button,input,select,textarea")) return;
      const r = host!.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      let best: Note | null = null, bd = 44;
      for (const n of notes) {
        const d = Math.hypot(n.x + n.ox - mx, noteY(n) + n.oy - my);
        if (d < bd) { bd = d; best = n; }
      }
      if (best) {
        best.pulse = 1;
        if (soundRef.current) playNote("soft", PENTA[Math.min(PENTA.length - 1, best.step)]);
      }
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("click", onClick);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("click", onClick);
    };
  }, [hostRef, canvasRef, reducedMotion]);
}

/* ---------------- Text on path ---------------- */
function PathText({ text }: { text: string }) {
  const { reducedMotion, lang } = useSite();
  const tp = useRef<SVGTextPathElement>(null);
  const unit = `${text} ✦ `;
  const full = unit.repeat(8);
  useEffect(() => {
    const el = tp.current;
    if (!el || reducedMotion) return;
    const textEl = el.parentNode as SVGTextElement;
    const len = textEl.getComputedTextLength() / 8;
    let off = 0, raf = 0, last = performance.now();
    const loop = (now: number) => {
      off = (off + ((now - last) / 1000) * 26) % len;
      last = now;
      el.setAttribute("startOffset", String(-off));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [text, reducedMotion]);
  return (
    <svg className="absolute inset-x-0 top-[13%] md:top-[9%] w-full h-[46%] pointer-events-none" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <path id="heroWave" d="M-40,330 C220,120 420,90 640,210 S1080,380 1480,70" fill="none" stroke="var(--ash)" strokeOpacity=".35" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <text className="font-mono" fontSize="15" letterSpacing="4" fill="var(--c-ink)" fillOpacity=".5">
        <textPath ref={tp} href="#heroWave">{full.toLocaleUpperCase(lang)}</textPath>
      </text>
    </svg>
  );
}

/* ---------------- Hero ---------------- */
export function Hero({ instruments }: { instruments: Instrument[] }) {
  const { t, lang, sound, setSound, chosen, goToForm } = useSite();
  const host = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useStaff(host, cv);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const id = requestAnimationFrame(() => setMounted(true)); return () => cancelAnimationFrame(id); }, []);

  const inst = chosen ? instruments.find((i) => i.slug === chosen) : null;
  const name = inst ? instText(t, lang, inst).name : "";
  const label = inst ? name : "Melodiya";
  const sub = inst ? `№ ${String(inst.sort).padStart(2, "0")} — ${name.toLocaleUpperCase(lang)}` : "BAKU · EST. 2026 · 33⅓";

  return (
    <section id="top" ref={host} className="theme-dark relative min-h-[100svh] overflow-hidden bg-cream" aria-labelledby="hero-title">
      <canvas ref={cv} className="absolute inset-0 pointer-events-none" aria-hidden />
      <PathText text={t.hero.path} />

      {/* Vinilin arxasında köz işıltısı (yalnız işıltı) */}
      <div aria-hidden className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-[30%] md:translate-x-[22%] w-[min(140vw,720px)] md:w-[min(110vh,1040px)] aspect-square rounded-full pointer-events-none opacity-60 md:opacity-75" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-300) / .55), rgb(var(--rgb-ember-500) / .32) 38%, rgb(var(--rgb-ember-700) / .14) 62%, transparent 78%)", filter: "blur(10px)", animation: "breathe 10s ease-in-out infinite" }} />
      {/* Vinil — sağ kənardan yarısı kəsilmiş */}
      <div className="absolute top-1/2 -translate-y-1/2 right-0 translate-x-[52%] md:translate-x-[34%] w-[min(118vw,560px)] md:w-[min(74vh,700px)] aspect-square opacity-30 md:opacity-100 z-0 md:z-[1] transition-opacity">
        <Vinyl label={label} sub={sub} slug={inst?.slug ?? null} />
      </div>

      {/* ✦ */}
      <Sparkle size={16} className="absolute left-[8%] top-[26%]" style={{ animationDelay: "0s" }} />
      <Sparkle size={11} className="absolute left-[46%] top-[20%]" style={{ animationDelay: "1.1s" }} />
      <Sparkle size={18} className="absolute left-[38%] bottom-[16%]" style={{ animationDelay: "2s" }} />
      <Sparkle size={10} className="absolute left-[60%] top-[48%] hidden md:block" style={{ animationDelay: ".6s" }} />
      <Sparkle size={13} className="absolute left-[18%] bottom-[30%] hidden md:block" style={{ animationDelay: "2.8s" }} />

      <div className="relative z-[2] mx-auto max-w-[1360px] px-5 md:px-10 pt-[124px] md:pt-[150px] pb-28 min-h-[100svh] flex flex-col pointer-events-none">
        <div className="flex items-center justify-between">
          <span className="mono-label text-ink/60">{t.hero.fig}</span>
        </div>

        <div className="my-auto pt-10">
          <h1 id="hero-title" className="font-display text-ink leading-[0.9] tracking-[-0.02em] text-[clamp(68px,13.2vw,212px)]">
            <span className="split-line"><span style={{ transform: mounted ? "none" : undefined, transitionDelay: ".1s" }}>{t.hero.titleA}</span></span>
            <span className="split-line pl-[0.9em] md:pl-[1.6em]"><span style={{ transform: mounted ? "none" : undefined, transitionDelay: ".28s" }}><em className="italic">{t.hero.titleB}</em><span className="text-num">.</span></span></span>
          </h1>

          <div className={`reveal ${mounted ? "is-in" : ""} mt-10 md:mt-12 max-w-[520px] pointer-events-auto`} style={{ transitionDelay: ".5s" }}>
            <p className="text-[19px] md:text-[20px] leading-relaxed text-ink/80">{t.hero.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" className="btn btn-primary" onClick={() => goToForm({})}>{t.hero.cta}<span aria-hidden>→</span></button>
              <a href="#concert" className="btn btn-outline">{t.hero.cta2}</a>
            </div>
            {/* Səs — tək düymə, vəziyyəti aydın görünür */}
            <button
              type="button"
              role="switch"
              aria-checked={sound}
              onClick={() => setSound(!sound)}
              className={`mt-7 group inline-flex items-center gap-3.5 h-[60px] pl-2 pr-3 rounded-full border transition-all duration-700 ${sound ? "border-accent bg-[rgb(var(--rgb-ember-500)/.12)]" : "border-ink/25 hover:border-ink"}`}
              style={{ transitionTimingFunction: "var(--ease-soft)" }}
            >
              <span className={`relative inline-flex w-11 h-11 items-center justify-center rounded-full transition-colors duration-700 ${sound ? "bg-accent text-graphite" : "bg-ink/10 text-ink"}`}>
                {sound ? (
                  <span className="flex items-end gap-[3px] h-4" aria-hidden>
                    {[0, 1, 2, 3].map((i) => <span key={i} className="w-[3px] rounded-full bg-graphite" style={{ height: "100%", animation: `eq 1s ${i * 0.15}s ease-in-out infinite alternate`, transformOrigin: "bottom" }} />)}
                  </span>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9l5 6M22 9l-5 6" /></svg>
                )}
              </span>
              <span className="flex flex-col items-start text-left leading-tight">
                <span className={`font-mono text-[12px] tracking-[.1em] uppercase transition-colors ${sound ? "text-num" : "text-muted"}`}>{sound ? t.sound.on : t.sound.off}</span>
                <span className="text-[16px] text-ink">{sound ? t.hero.soundActive : t.hero.sound}</span>
              </span>
              <span aria-hidden className={`ml-2 relative w-11 h-6 rounded-full transition-colors duration-500 ${sound ? "bg-accent" : "bg-ink/20"}`}>
                <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-paper transition-transform duration-500" style={{ transform: sound ? "translateX(20px)" : "none", transitionTimingFunction: "var(--ease-soft)", boxShadow: "0 2px 6px rgb(var(--rgb-graphite) / .4)" }} />
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between pt-8">
          <a href="#instruments" className="pointer-events-auto mono-label text-ink/60 hover:text-ink inline-flex items-center gap-3">
            <span className="inline-block w-px h-10 bg-[var(--ash)] origin-top animate-pulse" />{t.hero.scroll}
          </a>
        </div>
      </div>
    </section>
  );
}
