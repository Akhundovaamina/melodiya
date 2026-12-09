"use client";
import { useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { SectionHeading, Reveal } from "@/components/ui";
import type { Review } from "@/types";

export function Reviews({ reviews }: { reviews: Review[] }) {
  const { t } = useSite();
  return (
    <section id="reviews" className="theme-light bg-cream py-28 md:py-40 border-t border-brass" aria-labelledby="reviews-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <SectionHeading id="reviews-title" label={t.reviews.label} title={t.reviews.title} />
        <ul className="mt-16 md:mt-24 grid md:grid-cols-2 gap-x-16 gap-y-16">
          {reviews.map((r, i) => (
            <Reveal as="li" key={r.id} delay={(i % 2) * 140} className={i % 2 ? "md:mt-24" : ""}>
              <figure>
                <span className="font-display text-[90px] leading-[.5] text-num block" aria-hidden>“</span>
                <blockquote className="mt-3 font-display italic text-[clamp(26px,2.6vw,36px)] leading-[1.25]">{r.text}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="w-8 h-px bg-ember-700" aria-hidden />
                  <span className="font-mono text-[13px] tracking-[.06em] uppercase text-muted">
                    {r.author}{r.age ? ` · ${t.reviews.age(r.age)}` : ""} · {r.role === "parent" ? t.reviews.parent : t.reviews.student}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Faq() {
  const { t } = useSite();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="theme-light bg-cream py-28 md:py-40 border-t border-brass" aria-labelledby="faq-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10 grid lg:grid-cols-[0.8fr_1.2fr] gap-12 lg:gap-20">
        <SectionHeading id="faq-title" label={t.faq.label} title={t.faq.title} lead={t.faq.lead} />
        <ul className="border-t border-ink/15 lg:mt-24">
          {t.faq.items.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={i} className="border-b border-ink/15">
                <h3>
                  <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(isOpen ? null : i)} className="w-full flex items-center gap-5 py-6 text-left group">
                    <span className={`font-mono text-[13px] w-8 shrink-0 transition-colors ${isOpen ? "text-num" : "text-ink/50"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 font-display text-[clamp(22px,2.2vw,30px)] leading-tight group-hover:translate-x-1 transition-transform duration-500">{f.q}</span>
                    <span className={`w-10 h-10 shrink-0 rounded-full border flex items-center justify-center transition-all duration-700 ${isOpen ? "rotate-45 bg-accent border-accent" : "border-ink/25"}`} aria-hidden>
                      <svg width="12" height="12" viewBox="0 0 12 12"><path d="M6 0v12M0 6h12" stroke="var(--c-ink)" strokeWidth="1.5" /></svg>
                    </span>
                  </button>
                </h3>
                <div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="acc" data-open={isOpen}>
                  <div><p className="pl-[52px] pr-14 pb-7 text-[18px] leading-relaxed text-ink/80 max-w-[60ch]">{f.a}</p></div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
