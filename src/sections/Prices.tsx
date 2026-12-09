"use client";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { SectionHeading, Barcode, Reveal, useInView } from "@/components/ui";
import type { Instrument, InstrumentSlug, PricingSettings, TrialFormat } from "@/types";
import { instText } from "@/lib/inst";

export function calcPrice(p: PricingSettings, format: TrialFormat, perWeek: number) {
  const k = perWeek / p.base_lessons_per_week;
  const ind = Math.round(p.individual * k);
  const grp = Math.round(p.group * k);
  if (format === "individual") return { total: ind, full: ind, save: 0 };
  if (format === "group") return { total: grp, full: grp, save: 0 };
  const full = ind * 2;
  const total = Math.round(full * (1 - p.duet_discount / 100));
  return { total, full, save: full - total };
}

export function Prices({ pricing, instruments }: { pricing: PricingSettings; instruments: Instrument[] }) {
  const { t, lang, goToForm } = useSite();
  const [inst, setInst] = useState<InstrumentSlug>("piano");
  const [perWeek, setPerWeek] = useState(2);
  const [format, setFormat] = useState<TrialFormat>("individual");
  const res = calcPrice(pricing, format, perWeek);
  const duetPer = Math.round(pricing.individual * (1 - pricing.duet_discount / 100));

  const cards = [
    { key: "individual", title: t.prices.individual, price: pricing.individual, unit: t.prices.perMonth, note: t.prices.indNote, code: `MLD-IND-${pricing.individual}` },
    { key: "group", title: t.prices.group, price: pricing.group, unit: t.prices.perMonth, note: t.prices.grpNote, code: `MLD-GRP-${pricing.group}` },
    { key: "duet", title: t.prices.duet, price: duetPer, unit: `${t.prices.perMonth} · ${t.prices.perPerson}`, note: t.prices.duetNote, code: `MLD-DUO-${pricing.duet_discount}`, badge: `−${pricing.duet_discount}%` },
  ];

  return (
    <section id="prices" className="theme-light relative bg-cream py-28 md:py-40 overflow-hidden" aria-labelledby="prices-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <SectionHeading id="prices-title" label={t.prices.label} title={t.prices.title} lead={t.prices.lead} />

        <div className="relative mt-16 md:mt-24">
          {/* Şüşənin arxasında köz işıltıları — yalnız işıltı kimi */}
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <div className="absolute left-[2%] top-[10%] w-[38%] aspect-square rounded-full blur-3xl" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-300) / .55), transparent)" }} />
            <div className="absolute left-[38%] bottom-[-8%] w-[30%] aspect-square rounded-full blur-3xl" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-500) / .32), transparent)" }} />
            <div className="absolute right-[0%] top-[0%] w-[36%] aspect-square rounded-full blur-3xl" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-700) / .3), transparent)" }} />
          </div>
          <ul className="relative grid md:grid-cols-3 gap-5">
            {cards.map((c, i) => (
              <Reveal as="li" key={c.key} delay={i * 120} className="h-full">
                <PriceCard c={c} i={i} featured={c.key === "duet"} cta={t.prices.cta} week={t.prices.twoWeekly} onPick={() => goToForm({ format: c.key as TrialFormat, perWeek: 2, source: "calc" })} />
              </Reveal>
            ))}
          </ul>
        </div>
        <p className="mt-8 inline-flex items-center gap-3 text-[18px]"><span className="w-2 h-2 rounded-full bg-accent" aria-hidden />{t.prices.trialFree}</p>

        {/* Kalkulyator */}
        <Reveal className="mt-16 md:mt-20">
          <div className="rounded-[var(--radius-lg)] border border-brass grid lg:grid-cols-[1.3fr_1fr] overflow-hidden">
            <div className="p-6 md:p-10">
              <p className="mono-label text-muted">FIG. 08 — {t.prices.calc}</p>
              <div className="mt-8 grid gap-7">
                <fieldset>
                  <legend className="text-[16px] text-ink/70 mb-3">{t.prices.instrument}</legend>
                  <div className="flex flex-wrap gap-2">
                    {instruments.map((i) => (
                      <button key={i.slug} type="button" aria-pressed={inst === i.slug} onClick={() => setInst(i.slug)} className="chip">{instText(t, lang, i).name}</button>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="text-[16px] text-ink/70 mb-3">{t.prices.perWeek}</legend>
                  <div className="flex gap-2">
                    {[1, 2, 3].map((n) => (
                      <button key={n} type="button" aria-pressed={perWeek === n} onClick={() => setPerWeek(n)} className="chip !w-16 justify-center font-mono">{n}</button>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="text-[16px] text-ink/70 mb-3">{t.prices.format}</legend>
                  <div className="flex flex-wrap gap-2">
                    {(["individual", "group", "duet"] as TrialFormat[]).map((f) => (
                      <button key={f} type="button" aria-pressed={format === f} onClick={() => setFormat(f)} className="chip">{t.formats[f]}{f === "duet" && <span className="ml-2 font-mono text-[12px] opacity-70">−{pricing.duet_discount}%</span>}</button>
                    ))}
                  </div>
                </fieldset>
              </div>
            </div>
            <div className="bg-beige p-6 md:p-10 flex flex-col">
              <p className="mono-label text-ink/60">{t.prices.monthly}</p>
              <p className="mt-4 flex items-baseline gap-3" aria-live="polite">
                <span key={res.total} className="font-display text-[clamp(84px,10vw,128px)] leading-none" style={{ animation: "pop .6s var(--ease-soft)" }}>{res.total}</span>
                <span className="font-mono text-[15px] text-ink/70">{t.prices.currency}</span>
              </p>
              {format === "duet" ? (
                <p className="mt-3 text-[18px]">{t.prices.duetTotal(res.total)} · <span className="font-semibold">{t.prices.save(res.save)}</span> <s className="text-ink/45 ml-1">{res.full}</s></p>
              ) : (
                <p className="mt-3 text-[16px] text-ink/65">{t.formats[format]} · {t.form.perWeek(perWeek)}</p>
              )}
              <div className="mt-auto pt-10">
                <button type="button" className="btn btn-primary w-full whitespace-normal text-center py-3" onClick={() => goToForm({ instrument: inst, format, perWeek, source: "calc" })}>{t.prices.cta}</button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
      <style>{`@keyframes pop{from{opacity:.2;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>
    </section>
  );
}

type Card = { key: string; title: string; price: number; unit: string; note: string; code: string; badge?: string };

/** Danışan bilet-kart: mouse ilə əyilir, işıq kursoru izləyir, qiymət sayılır, ştrix-kod skan olunur */
function PriceCard({ c, i, featured, cta, week, onPick }: { c: Card; i: number; featured: boolean; cta: string; week: string; onPick: () => void }) {
  const { reducedMotion, t } = useSite();
  const { ref, inView } = useInView<HTMLButtonElement>(0.1);
  // Qiymət həmişə düzgün dəyərlə başlayır (admin-dən gələn). Sayma yalnız əlavə effektdir:
  // kart görünməsə və ya animasiya kəsilsə belə, rəqəm heç vaxt 0-da qalmır.
  const [n, setN] = useState(c.price);
  const [tilt, setTilt] = useState({ x: 0, y: 0, px: 50, py: 20, on: false });
  const raf = useRef(0);
  const played = useRef(false);

  useEffect(() => { setN(c.price); }, [c.price]);

  useEffect(() => {
    if (!inView || played.current || reducedMotion) return;
    played.current = true;
    const start = performance.now();
    const loop = (now: number) => {
      const p = Math.min(1, (now - start) / 1100);
      setN(Math.max(1, Math.round(c.price * (1 - Math.pow(1 - p, 3)))));
      if (p < 1) raf.current = requestAnimationFrame(loop);
      else setN(c.price);
    };
    raf.current = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf.current); setN(c.price); };
  }, [inView, c.price, reducedMotion]);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    setTilt({ x: reducedMotion ? 0 : (0.5 - py) * 8, y: reducedMotion ? 0 : (px - 0.5) * 10, px: px * 100, py: py * 100, on: true });
  };

  const bg = featured
    ? "radial-gradient(120% 80% at 85% 0%, rgb(var(--rgb-ember-500) / .55), transparent 55%), radial-gradient(90% 70% at 0% 100%, rgb(var(--rgb-ember-700) / .45), transparent 60%), var(--graphite-2)"
    : `linear-gradient(${i === 0 ? 160 : 200}deg, rgb(var(--rgb-paper) / .82) 0%, rgb(var(--rgb-ember-100) / .62) 55%, rgb(var(--rgb-ember-300) / .28) 100%)`;

  return (
    <div className="h-full" style={{ perspective: "1100px" }}>
      <button
        ref={ref}
        type="button"
        onClick={onPick}
        onPointerMove={onMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0, px: 50, py: 20, on: false })}
        className={`group relative h-full w-full text-left rounded-[28px] flex flex-col overflow-hidden border ${featured ? "theme-dark text-ink border-[rgb(var(--rgb-paper)/.12)]" : "border-[rgb(var(--rgb-paper)/.9)]"}`}
        style={{
          background: bg,
          backdropFilter: "blur(16px) saturate(1.15)",
          WebkitBackdropFilter: "blur(16px) saturate(1.15)",
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(${tilt.on ? -6 : 0}px)`,
          transition: "transform .6s var(--ease-soft), box-shadow .6s var(--ease-soft)",
          boxShadow: tilt.on ? "0 40px 70px -30px rgb(var(--rgb-graphite) / .45)" : "var(--shadow-soft)",
        }}
      >
        {/* işıq kursoru izləyir */}
        <span aria-hidden className="absolute inset-0 pointer-events-none transition-opacity duration-500" style={{ opacity: tilt.on ? 1 : 0, background: `radial-gradient(380px circle at ${tilt.px}% ${tilt.py}%, ${featured ? "rgb(var(--rgb-ember-300) / .22)" : "rgb(var(--rgb-paper) / .75)"}, transparent 60%)` }} />

        <span className="relative p-7 md:p-8 flex-1 block">
          <span className="flex items-center justify-between">
            <span className="font-mono text-[13px] text-num">{String(i + 1).padStart(2, "0")} · {t.prices.ticketLabel}</span>
            {c.badge ? <span className="font-mono text-[14px] font-bold rounded-full bg-accent text-graphite px-3 py-1">{c.badge}</span> : <span className="mono-label text-muted">{week}</span>}
          </span>
          <span className="mt-8 block font-display text-[38px] leading-none">{c.title}</span>
          <span className="mt-6 flex items-baseline gap-2 flex-wrap">
            <span className="font-display text-[84px] leading-none tabular-nums">{n}</span>
            <span className="font-mono text-[13px] text-muted">{c.unit}</span>
          </span>
          <span className="mt-4 block text-[17px] text-ink/75">{c.note}</span>
        </span>

        <span className="relative h-7 flex items-center" aria-hidden>
          <span className={`absolute -left-3.5 w-7 h-7 rounded-full ${featured ? "bg-paper" : "bg-cream"}`} />
          <span className="flex-1 mx-6 border-t border-dashed border-ink/25" />
          <span className={`absolute -right-3.5 w-7 h-7 rounded-full ${featured ? "bg-paper" : "bg-cream"}`} />
        </span>

        <span className="relative block px-7 md:px-8 pt-3 pb-6">
          <span className="relative block">
            <Barcode code={c.code} color="var(--c-ink)" className="w-full opacity-75" height={36} />
            {/* skan xətti */}
            <span aria-hidden className="absolute inset-y-[-4px] w-[2px] rounded-full bg-accent opacity-0 group-hover:opacity-100" style={{ boxShadow: "0 0 12px 2px rgb(var(--rgb-ember-500) / .7)", animation: tilt.on && !reducedMotion ? "scan 1.6s ease-in-out infinite alternate" : "none", left: 0 }} />
          </span>
          <span className="mt-2 block font-mono text-[11px] tracking-[.3em] text-muted">{c.code}</span>
        </span>
        <span className={`relative flex items-center justify-between gap-3 px-7 md:px-8 py-4 border-t ${featured ? "border-ink/10" : "border-[rgb(var(--rgb-graphite)/.08)]"}`}>
          <span className="text-[15px] font-semibold text-ink">{cta}</span>
          <span aria-hidden className="shrink-0 w-9 h-9 rounded-full bg-accent text-graphite flex items-center justify-center transition-transform duration-500 group-hover:translate-x-1">→</span>
        </span>
      </button>
    </div>
  );
}
