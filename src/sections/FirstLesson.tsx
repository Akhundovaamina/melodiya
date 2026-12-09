"use client";
import { useSite } from "@/components/SiteProvider";
import { SectionHeading, useInView, Reveal } from "@/components/ui";

export function FirstLesson() {
  const { t } = useSite();
  const { ref, inView } = useInView<HTMLOListElement>(0.2);
  return (
    <section id="lesson" className="theme-light bg-cream py-28 md:py-40" aria-labelledby="lesson-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <SectionHeading id="lesson-title" label={t.lesson.label} title={t.lesson.title} lead={t.lesson.lead} />
        <ol ref={ref} className={`relative mt-16 md:mt-24 grid md:grid-cols-3 gap-12 md:gap-10 ${inView ? "is-in" : ""}`}>
          {/* Stepper xətti */}
          <span aria-hidden className="hidden md:block absolute left-0 right-0 top-[22px] h-px bg-[var(--stone)] origin-left transition-transform duration-[1800ms]" style={{ transform: inView ? "scaleX(1)" : "scaleX(0)", transitionTimingFunction: "var(--ease-soft)" }} />
          <span aria-hidden className="md:hidden absolute left-[22px] top-0 bottom-0 w-px bg-[var(--stone)] origin-top transition-transform duration-[1800ms]" style={{ transform: inView ? "scaleY(1)" : "scaleY(0)" }} />
          {t.lesson.steps.map((s, i) => (
            <li key={i} className="relative pl-16 md:pl-0">
              <span className="absolute md:relative left-0 top-0 inline-flex items-center justify-center w-11 h-11 rounded-full bg-cream border border-[var(--stone)] font-mono text-[14px] text-num transition-all duration-700" style={{ transitionDelay: `${300 + i * 350}ms`, transform: inView ? "scale(1)" : "scale(.4)", opacity: inView ? 1 : 0 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="md:mt-8 font-display text-[clamp(32px,3.4vw,48px)] leading-[1.02]">
                <span className="split-line"><span style={{ transitionDelay: `${400 + i * 350}ms` }}>{s.t}</span></span>
              </h3>
              <p className="mt-4 text-[18px] leading-relaxed text-ink/75 max-w-[34ch]">
                <span className="split-line"><span style={{ transitionDelay: `${550 + i * 350}ms` }}>{s.d}</span></span>
              </p>
            </li>
          ))}
        </ol>
        <ul className="mt-16 flex flex-wrap gap-3">
          {t.lesson.chips.map((c, i) => (
            <Reveal as="li" key={c} delay={i * 90}>
              <span className="inline-flex items-center gap-3 min-h-[52px] pl-2 pr-5 rounded-full bg-beige border border-ink/[.06] text-[17px]">
                <span aria-hidden className="w-9 h-9 rounded-full bg-cream flex items-center justify-center">
                  <svg width="14" height="14" viewBox="0 0 14 14"><path d="M2.5 7.4l2.8 2.8 6.2-6.4" fill="none" stroke="var(--ember-700)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                {c}
              </span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
