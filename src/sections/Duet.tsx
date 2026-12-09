"use client";
import { useSite } from "@/components/SiteProvider";
import { SectionHeading, Reveal } from "@/components/ui";
import type { PricingSettings } from "@/types";

export function Duet({ pricing }: { pricing: PricingSettings }) {
  const { t, goToForm } = useSite();
  return (
    <section id="duet" className="theme-tint bg-cream py-28 md:py-40" aria-labelledby="duet-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <SectionHeading id="duet-title" label={t.duet.label} title={t.duet.title} titleItalic={t.duet.titleB} lead={t.duet.lead} />
        <ul className="mt-16 md:mt-24 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.duet.pairs.map((p, i) => (
            <Reveal as="li" key={i} delay={i * 120} className="group">
              <div className="relative overflow-hidden h-full rounded-[var(--radius-lg)] bg-beige p-6 md:p-7 flex flex-col transition-all duration-700 group-hover:-translate-y-1.5 group-hover:shadow-[var(--shadow-soft)]" style={{ transitionTimingFunction: "var(--ease-soft)" }}>
                {/* şəffaf vinil — göz yormayan fon detalı */}
                <svg aria-hidden viewBox="0 0 200 200" className="absolute -right-16 -top-16 w-[220px] h-[220px] opacity-[.09] group-hover:opacity-[.16] transition-opacity duration-700 pointer-events-none">
                  <g className="duet-vinyl">
                    <circle cx="100" cy="100" r="98" fill="var(--graphite)" />
                    {[88, 80, 72, 64, 56, 48].map((r) => <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="var(--paper)" strokeOpacity=".5" strokeWidth=".6" />)}
                    <circle cx="100" cy="100" r="30" fill="var(--ember-500)" />
                    <circle cx="100" cy="100" r="3" fill="var(--paper)" />
                  </g>
                </svg>
                <div className="relative flex items-center justify-between">
                  <span className="font-mono text-[13px] text-num">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="relative mt-12 font-display text-[40px] leading-[0.95]">{p.a}<br /><span className="text-num">+</span> <em className="italic">{p.b}</em></p>
                <p className="relative mt-auto pt-6 text-[16px] text-ink/70">{p.note}</p>
              </div>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-6">
          <div className="rounded-[var(--radius-lg)] bg-beige/60 border border-brass p-6 md:p-10 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <div className="font-display leading-none text-[clamp(84px,11vw,150px)] text-ink">
              <span className="text-ember-700">−</span>{pricing.duet_discount}<span className="text-[0.5em] align-top">%</span>
            </div>
            <div className="flex-1">
              <p className="mono-label text-muted">{t.duet.pack}</p>
              <p className="mt-2 font-display text-[clamp(28px,3vw,40px)] leading-tight">{t.duet.packText(pricing.duet_discount)}</p>
            </div>
            <button type="button" className="btn btn-primary self-start md:self-center" onClick={() => goToForm({ format: "duet", source: "duet" })}>{t.duet.cta}</button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
