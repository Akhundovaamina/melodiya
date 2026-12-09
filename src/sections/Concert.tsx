"use client";
import Link from "next/link";
import { useSite } from "@/components/SiteProvider";
import { SectionHeading, Reveal, Sparkle } from "@/components/ui";
import { RegisterCard, ProgramList } from "@/components/ConcertParts";
import { concertHref } from "@/lib/slug";
import { fmtDate } from "@/lib/format";
import type { Concert as ConcertT, Instrument, PastConcert } from "@/types";

export { isPhone } from "@/components/ConcertParts";


export function Concert({ concert, past, instruments }: { concert: ConcertT | null; past: PastConcert[]; instruments: Instrument[] }) {
  const { t, lang, reducedMotion } = useSite();
  return (
    <section id="concert" className="theme-dark relative bg-cream text-ink py-28 md:py-40 overflow-hidden" aria-labelledby="concert-title">
      {/* Səhnə işığı (video yoxdursa poster) */}
      <div className="absolute inset-0" aria-hidden>
        {concert?.video_url ? (
          // Tələbə ifası: səssiz loop, bölmənin yuxarı hissəsində; aşağıya doğru qrafitə qarışır
          <div className="absolute inset-x-0 top-0 h-[78vh] md:h-[92vh]">
            <video
              key={concert.video_url}
              className="w-full h-full object-cover object-[35%_55%] opacity-[.62]"
              src={concert.video_url}
              poster={concert.poster_url ?? undefined}
              autoPlay={!reducedMotion}
              muted loop playsInline preload="metadata"
            />
            <div className="absolute inset-0" style={{ background: "radial-gradient(80% 70% at 30% 45%, transparent, rgb(var(--rgb-graphite) / .55))" }} />
          </div>
        ) : (
          <div className="absolute inset-0">
            <div className="absolute left-1/2 -top-[20%] -translate-x-1/2 w-[90vw] h-[90vw] max-w-[1200px] max-h-[1200px] rounded-full" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-300) / .18), rgb(var(--rgb-ember-500) / .07) 55%, transparent)", animation: "breathe 9s ease-in-out infinite" }} />
            <div className="absolute right-[-10%] bottom-[-30%] w-[60vw] h-[60vw] rounded-full" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-700) / .16), transparent)", animation: "breathe 12s ease-in-out infinite reverse" }} />
          </div>
        )}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgb(var(--rgb-graphite) / .6), rgb(var(--rgb-graphite) / .25) 40%, rgb(var(--rgb-graphite) / .92))" }} />
      </div>
      <Sparkle size={14} className="absolute right-[12%] top-[14%]" />
      <Sparkle size={10} className="absolute left-[6%] top-[38%]" style={{ animationDelay: "1.4s" }} />

      <div className="relative mx-auto max-w-[1360px] px-5 md:px-10">
        <SectionHeading id="concert-title" label={t.concert.label} title={t.concert.title} lead={t.concert.lead} />

        {!concert ? (
          <p className="mt-16 font-display italic text-[32px] text-ink/85">{t.concert.none}</p>
        ) : (
          <div className="mt-16 md:mt-20 grid lg:grid-cols-[1fr_1.05fr] gap-12 lg:gap-16 items-start">
            <Reveal><RegisterCard concert={concert} /></Reveal>

            <Reveal delay={150}>
              <ProgramList program={concert.program} instruments={instruments} />

              <p className="mt-14 mono-label text-ink/60">{t.concert.past}</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {past.map((pc, i) => (
                  <Link key={pc.id} href={concertHref(pc.slug)} className="group relative block rounded-[20px] overflow-hidden aspect-[4/5] bg-ink/5 border border-ink/10 focus-visible:outline-2" aria-label={`${pc.title} — ${t.concertPage.more}`}>
                    {pc.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={pc.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.05]" style={{ transitionTimingFunction: "var(--ease-soft)" }} />
                    )}
                    {pc.image && <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 35%, rgb(var(--rgb-graphite) / .88))" }} />}
                    {!pc.image && <div className="absolute inset-0" aria-hidden style={{ background: i % 2 ? "radial-gradient(80% 60% at 30% 30%, rgb(var(--rgb-ember-700) / .35), transparent)" : "radial-gradient(70% 60% at 60% 40%, rgb(var(--rgb-ember-300) / .25), transparent)" }} />}
                    <span className="absolute inset-x-0 bottom-0 p-4 block">
                      <span className="mono-label text-ink/70 block">{fmtDate(pc.date + "T12:00:00+04:00", t.months, lang, false, true)}</span>
                      <span className="font-display text-[22px] leading-tight mt-1 block">{pc.title}</span>
                      {pc.caption && <span className="text-[14px] text-ink/75 mt-1 block">{pc.caption}</span>}
                      <span className="mt-2 block font-mono text-[13px] text-num group-hover:translate-x-1 transition-transform">{t.concertPage.more}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
}

