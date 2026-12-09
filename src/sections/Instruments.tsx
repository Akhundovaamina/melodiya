"use client";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { SectionHeading, Reveal } from "@/components/ui";
import { InstrumentArt } from "@/components/InstrumentArt";
import { playNote, SIGNATURE } from "@/lib/sound";
import { INSTRUMENT_PHOTO, instColor } from "@/lib/media";
import type { Instrument, InstrumentSlug } from "@/types";

export function Instruments({ instruments }: { instruments: Instrument[] }) {
  const { t, lang, sound, goToForm, reducedMotion } = useSite();
  const [hovered, setHovered] = useState<InstrumentSlug | null>(null);
  const [open, setOpen] = useState<InstrumentSlug | null>(null);
  const [fine, setFine] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const lastSound = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setFine(mq.matches);
  }, []);

  // Kart kursoru yumşaq izləyir
  useEffect(() => {
    if (!fine) return;
    let raf = 0;
    const pos = { x: 0, y: 0 };
    const loop = () => {
      const k = reducedMotion ? 1 : 0.12;
      pos.x += (target.current.x - pos.x) * k;
      pos.y += (target.current.y - pos.y) * k;
      if (cardRef.current) cardRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [fine, reducedMotion]);

  const onMove = (e: React.PointerEvent) => {
    const r = listRef.current!.getBoundingClientRect();
    target.current = { x: e.clientX - r.left + 150, y: e.clientY - r.top };
  };

  const enter = (slug: InstrumentSlug) => {
    if (!fine) return;
    setHovered(slug);
    const now = performance.now();
    if (sound && now - lastSound.current > 160) { lastSound.current = now; playNote(slug, SIGNATURE[slug], 0.6); }
  };

  const txt = (i: Instrument) => (lang === "az" ? { name: i.name, short: i.short, forWho: i.for_who } : t.instrumentText[i.slug]);

  return (
    <section id="instruments" className="theme-light relative bg-cream py-28 md:py-40" aria-labelledby="instruments-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <SectionHeading id="instruments-title" label={t.instruments.label} title={t.instruments.title} lead={t.instruments.lead} />

        <div ref={listRef} className="relative mt-16 md:mt-24" onPointerMove={fine ? onMove : undefined} onPointerLeave={() => setHovered(null)}>
          {/* Kursoru izləyən glass kart */}
          {fine && (
            <div ref={cardRef} aria-hidden className="pointer-events-none absolute left-0 top-0 z-20 w-[260px] h-[320px]" style={{ transition: "opacity .5s var(--ease-soft)", opacity: hovered && !open ? 1 : 0 }}>
              <div className="w-full h-full flex items-center justify-center relative" style={{ transform: hovered && !open ? "scale(1) rotate(-4deg)" : "scale(.85) rotate(0deg)", transition: "transform .8s var(--ease-soft)" }}>
                {hovered && (INSTRUMENT_PHOTO[hovered]
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={INSTRUMENT_PHOTO[hovered]} alt="" className="w-full h-full object-contain" style={{ filter: "drop-shadow(0 0 1px rgb(var(--rgb-graphite) / .45)) drop-shadow(0 22px 26px rgb(var(--rgb-graphite) / .35))" }} />
                  : <InstrumentArt slug={hovered} className="w-full h-full" />)}
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[62px] h-[62px] rounded-full bg-accent flex items-center justify-center shadow-[0_0_0_10px_rgb(var(--rgb-ember-300)/.3)]">
                  <span className="font-mono text-[13px] font-bold tracking-[.12em] text-graphite">{t.instruments.view}</span>
                </span>
              </div>
            </div>
          )}

          <ul className="border-t border-ink/15">
            {instruments.map((inst, idx) => {
              const x = txt(inst);
              const isOpen = open === inst.slug;
              const dim = fine && hovered && hovered !== inst.slug && !open;
              const active = (fine && hovered === inst.slug) || isOpen;
              return (
                <li key={inst.id} className="border-b border-ink/15">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`inst-${inst.slug}`}
                    onPointerEnter={() => enter(inst.slug)}
                    onClick={() => { setOpen(isOpen ? null : inst.slug); if (!fine && sound) playNote(inst.slug, SIGNATURE[inst.slug], 0.6); }}
                    className="w-full grid grid-cols-[62px_1fr_auto] md:grid-cols-[90px_1fr_260px_40px] items-center gap-3 md:gap-6 py-5 md:py-7 text-left group"
                  >
                    <span className={`inline-flex items-center gap-2 font-mono text-[14px] transition-colors duration-500 ${active ? "text-num" : "text-muted"}`}>
                      <span aria-hidden className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: instColor(inst.slug), boxShadow: inst.slug === "piano" ? "inset 0 0 0 1px var(--inst-piano-edge)" : undefined }} />
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span
                      className="font-display leading-none text-[clamp(44px,7.4vw,112px)] transition-all duration-700"
                      style={{ transform: active ? "translateX(24px)" : "none", opacity: dim ? 0.22 : 1, color: "var(--c-ink)", transitionTimingFunction: "var(--ease-soft)" }}
                    >
                      {active ? <span className="italic">{x.name}</span> : x.name}
                    </span>
                    <span className={`hidden md:block font-mono text-[14px] tracking-[.04em] transition-opacity duration-700 ${dim ? "opacity-25" : "text-muted"}`}>{x.short}</span>
                    <span className={`justify-self-end w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-700 ${isOpen ? "rotate-45 border-accent bg-accent" : "border-ink/25 group-hover:border-ink"}`} aria-hidden>
                      <svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 1v12M1 7h12" stroke="var(--c-ink)" strokeWidth="1.5" /></svg>
                    </span>
                  </button>
                  <div id={`inst-${inst.slug}`} className="acc" data-open={isOpen} role="region" aria-label={x.name}>
                    <div>
                      <div className="grid lg:grid-cols-[1.25fr_1fr] gap-8 lg:gap-14 pb-12 pt-2 md:pl-[90px]">
                        <div className="rounded-[var(--radius-lg)] bg-beige p-4 md:p-8">
                          <p className="mono-label text-muted mb-2">{t.instruments.anatomy} · FIG. {String(idx + 1).padStart(2, "0")}</p>
                          {isOpen && <AnatomyDraw slug={inst.slug} labels={t.instrumentText[inst.slug].parts} title={x.name} />}
                        </div>
                        <div className="flex flex-col justify-center">
                          {INSTRUMENT_PHOTO[inst.slug] && (
                            <div className="relative mb-8 h-[240px] md:h-[280px] py-4 flex items-center justify-start">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={INSTRUMENT_PHOTO[inst.slug]} alt={x.name} loading="lazy" className="max-h-full max-w-[85%] object-contain" style={{ filter: "drop-shadow(0 0 1px rgb(var(--rgb-graphite) / .45)) drop-shadow(0 26px 30px rgb(var(--rgb-graphite) / .3))" }} />
                            </div>
                          )}
                          <p className="mono-label text-muted md:hidden mb-3">{x.short}</p>
                          <p className="mono-label text-num mb-3">{t.instruments.forWho}</p>
                          <p className="text-[20px] leading-relaxed max-w-[38ch]">{x.forWho}</p>
                          <div className="mt-8">
                            <button type="button" className="btn btn-primary" onClick={() => goToForm({ instrument: inst.slug, source: "list" })}>{t.instruments.cta}</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <Reveal className="mt-16 md:mt-20 flex items-start gap-5 max-w-[760px]">
          <span className="font-display italic text-[56px] leading-none text-num" aria-hidden>“</span>
          <p className="font-display text-[clamp(26px,3vw,38px)] leading-[1.2]">{t.instruments.note}</p>
        </Reveal>
      </div>
    </section>
  );
}

function AnatomyDraw({ slug, labels, title }: { slug: InstrumentSlug; labels: string[]; title: string }) {
  const [d, setD] = useState(0);
  useEffect(() => {
    let raf = 0; const start = performance.now();
    const loop = (now: number) => {
      const p = Math.min(1, (now - start) / 1400);
      setD(1 - Math.pow(1 - p, 3));
      if (p < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [slug]);
  return <InstrumentArt slug={slug} labels={labels} draw={d} title={title} className="w-full h-auto max-h-[520px]" />;
}
