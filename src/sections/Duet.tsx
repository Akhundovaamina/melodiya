"use client";
import { useSite } from "@/components/SiteProvider";
import { SectionHeading, Reveal } from "@/components/ui";
import type { PricingSettings } from "@/types";

// Hər kartın vinil etiketi fərqli rəngdə
const LABELS = ["var(--ember-500)", "var(--ember-300)", "var(--ember-700)", "var(--inst-guitar)"];

/** Vinil: qrafit disk, incə yivlər, rəngli etiket, ortada deşik. Xarici qat həmişə yavaş fırlanır (~20 san),
 *  daxili qat yalnız hover-də əlavə fırlanır — sürət yumşaq artır, sıçrayış olmur. */
function Vinyl({ label }: { label: string }) {
  return (
    <span className="duet-vinyl-spin block w-full h-full">
      <span className="duet-vinyl-boost block w-full h-full">
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden>
          <circle cx="100" cy="100" r="99" fill="var(--graphite)" />
          {[92, 86, 80, 74, 68, 62, 56, 50, 44].map((r, i) => (
            <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="var(--line-dark)" strokeWidth={i % 3 === 0 ? 1.1 : 0.6} />
          ))}
          {/* işıq əksi — fırlananda vinil hissi verir */}
          <path d="M100,8 A92,92 0 0,1 178,58" fill="none" stroke="var(--paper)" strokeOpacity=".12" strokeWidth="5" strokeLinecap="round" />
          <circle cx="100" cy="100" r="34" fill={label} />
          <circle cx="100" cy="100" r="28" fill="none" stroke="var(--graphite)" strokeOpacity=".18" strokeWidth=".8" />
          <circle cx="100" cy="100" r="4" fill="var(--paper)" />
        </svg>
      </span>
    </span>
  );
}

export function Duet({ pricing }: { pricing: PricingSettings }) {
  const { t, goToForm } = useSite();
  return (
    <section id="duet" className="theme-tint bg-[var(--ember-100)] py-28 md:py-40" aria-labelledby="duet-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <SectionHeading id="duet-title" label={t.duet.label} title={t.duet.title} titleItalic={t.duet.titleB} lead={t.duet.lead} />

        <ul className="mt-20 md:mt-28 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-24">
          {t.duet.pairs.map((p, i) => (
            <Reveal as="li" key={i} delay={i * 120} className="duet-card relative">
              {/* Vinil üzlüyün arxasındadır və sağ yuxarı küncdən çıxır */}
              <span aria-hidden className="duet-disc absolute z-0 -top-[76px] -right-4 w-[118px] h-[118px] md:-top-[98px] md:-right-[30px] md:w-[150px] md:h-[150px]">
                <Vinyl label={LABELS[i]} />
              </span>
              {/* Albom üzlüyü */}
              <div className="duet-sleeve relative z-10 h-full min-h-[260px] rounded-[24px] bg-[var(--paper)] p-7 flex flex-col" style={{ boxShadow: "0 18px 40px -26px rgb(var(--rgb-graphite) / .35), 0 2px 6px -3px rgb(var(--rgb-graphite) / .1)" }}>
                <span className="font-mono text-[13px] tracking-[.06em] text-[var(--ember-700)]">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-14 font-display text-[42px] leading-[0.95] text-[var(--graphite)]">
                  {p.a}
                  <br />
                  <span className="text-[var(--ember-700)]">+</span>{" "}
                  <em className="italic text-[var(--ember-700)]">{p.b}</em>
                </p>
                <p className="mt-auto pt-7 text-[16px] leading-snug text-[var(--slate)]">{p.note}</p>
              </div>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-14 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          <span className="inline-flex self-start sm:self-auto items-center rounded-full bg-[var(--ember-900)] text-[var(--ember-100)] font-mono text-[14px] tracking-[.06em] px-4 h-10">
            −{pricing.duet_discount}% {t.duet.pack}
          </span>
          <p className="text-[18px] text-[var(--graphite)]">{t.duet.packText(pricing.duet_discount)}</p>
          <button type="button" className="btn btn-primary sm:ml-auto self-start sm:self-auto" onClick={() => goToForm({ format: "duet", source: "duet" })}>
            {t.duet.cta}
          </button>
        </Reveal>
      </div>
    </section>
  );
}
