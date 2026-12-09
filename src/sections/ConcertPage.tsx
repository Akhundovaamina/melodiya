"use client";
import Link from "next/link";
import { useSite } from "@/components/SiteProvider";
import { Reveal, Sparkle } from "@/components/ui";
import { RegisterCard, ProgramList, useCountdown } from "@/components/ConcertParts";
import { fmtDate } from "@/lib/format";
import type { Concert, ContactInfo, Instrument } from "@/types";

const GALLERY = ["/concert/autumn.webp", "/concert/summer.webp", "/concert/poster.webp", "/teachers/violin.webp", "/teachers/kamancha.webp", "/teachers/vocal.webp"];

export function ConcertPage({ concert, past, poster, instruments, contact }: { concert: Concert; past: boolean; poster: string | null; instruments: Instrument[]; contact: ContactInfo }) {
  const { t, lang, goToForm, reducedMotion } = useSite();
  const cp = t.concertPage;
  const ms = useCountdown(concert.starts_at, 30000);
  const ages = concert.program.map((p) => p.age).filter((a): a is number => typeof a === "number");
  const performers = concert.program.length;
  const dateStr = fmtDate(concert.starts_at, t.months, lang, true, true);
  const gallery = [...new Set([poster, ...GALLERY].filter(Boolean) as string[])].slice(0, 5);

  const parts = ms === null ? null : [Math.floor(ms / 864e5), Math.floor((ms % 864e5) / 36e5), Math.floor((ms % 36e5) / 6e4)];

  return (
    <>
      {/* Başlıq — dark səhnə, ana səhifənin konsert bölməsi ilə eyni dil */}
      <section id="top" className="theme-dark relative bg-cream text-ink pt-36 md:pt-44 pb-16 md:pb-24 overflow-hidden" aria-labelledby="cp-title">
        <div className="absolute inset-0" aria-hidden>
          {!past && concert.video_url ? (
            <div className="absolute inset-0">
              <video className="w-full h-full object-cover object-[35%_55%] opacity-[.45]" src={concert.video_url} poster={concert.poster_url ?? undefined} autoPlay={!reducedMotion} muted loop playsInline preload="metadata" />
            </div>
          ) : poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={poster} alt="" className="absolute inset-0 w-full h-full object-cover opacity-[.4]" />
          ) : null}
          <div className="absolute left-1/2 -top-[30%] -translate-x-1/2 w-[90vw] h-[90vw] max-w-[1100px] max-h-[1100px] rounded-full" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-300) / .16), rgb(var(--rgb-ember-500) / .06) 55%, transparent)" }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgb(var(--rgb-graphite) / .55), rgb(var(--rgb-graphite) / .35) 45%, rgb(var(--rgb-graphite) / .96))" }} />
        </div>
        <Sparkle size={14} className="absolute right-[12%] top-[22%]" />

        <div className="relative mx-auto max-w-[1360px] px-5 md:px-10">
          <Link href="/#concert" className="inline-flex items-center gap-2 font-mono text-[14px] tracking-[.04em] text-ink/75 hover:text-num transition-colors">{cp.back}</Link>
          <p className="mt-10 mono-label text-num">{past ? cp.past : cp.upcoming}</p>
          <h1 id="cp-title" className="mt-4 font-display text-[clamp(56px,9vw,140px)] leading-[.92]">{concert.title}</h1>

          <dl className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-ink/12 rounded-[20px] overflow-hidden max-w-[1100px]">
            <div className="bg-cream/60 p-5"><dt className="mono-label text-ink/55">{cp.when}</dt><dd className="mt-2 text-[18px]">{dateStr}</dd></div>
            <div className="bg-cream/60 p-5">
              <dt className="mono-label text-ink/55">{cp.venue}</dt>
              <dd className="mt-2 text-[18px]">{concert.venue}{contact.map_url && <a href={contact.map_url} target="_blank" rel="noopener" className="block mt-1 font-mono text-[13px] text-num hover:underline">{cp.map}</a>}</dd>
            </div>
            {past ? (
              <>
                <div className="bg-cream/60 p-5"><dt className="mono-label text-ink/55">{cp.performers}</dt><dd className="mt-2 font-display text-[34px] leading-none text-num">{performers || "—"}</dd></div>
                <div className="bg-cream/60 p-5"><dt className="mono-label text-ink/55">{cp.ageRange}</dt><dd className="mt-2 font-display text-[34px] leading-none">{ages.length ? cp.ages(Math.min(...ages), Math.max(...ages)) : "—"}</dd></div>
              </>
            ) : (
              <>
                <div className="bg-cream/60 p-5"><dt className="mono-label text-ink/55">{cp.duration}</dt><dd className="mt-2 text-[18px]">{cp.durationValue}</dd></div>
                <div className="bg-cream/60 p-5"><dt className="mono-label text-ink/55">{cp.entry}</dt><dd className="mt-2 text-[18px]">{cp.free}</dd></div>
              </>
            )}
          </dl>

          {!past && (
            <div className="mt-10" aria-live="off">
              <p className="mono-label text-ink/60">{cp.countdown}</p>
              {parts && ms! > 0 ? (
                <p className="mt-3 flex items-baseline gap-6 md:gap-10">
                  {parts.map((v, i) => (
                    <span key={i} className="flex items-baseline gap-2">
                      <span className="font-display text-[56px] md:text-[80px] leading-none tabular-nums">{String(v).padStart(2, "0")}</span>
                      <span className="font-mono text-[13px] text-ink/60">{cp.units[i]}</span>
                    </span>
                  ))}
                </p>
              ) : <p className="mt-3 font-display italic text-[36px] text-num">{parts ? cp.started : "—"}</p>}
            </div>
          )}
        </div>
      </section>

      {/* Məzmun */}
      <section className="theme-dark relative bg-cream text-ink pb-28 md:pb-40" aria-label={concert.title}>
        <div className="mx-auto max-w-[1360px] px-5 md:px-10 grid lg:grid-cols-[1.05fr_1fr] gap-14 lg:gap-20 items-start">
          <div>
            <Reveal>
              <p className="mono-label text-ink/60">{cp.about}</p>
              <p className="mt-5 font-display text-[clamp(26px,2.6vw,36px)] leading-[1.25] max-w-[30ch]">{concert.caption || cp.aboutDefault}</p>
            </Reveal>
            <Reveal className="mt-16" delay={100}>
              <ProgramList program={concert.program} instruments={instruments} side={past ? "SIDE B" : "SIDE A"} />
            </Reveal>
          </div>

          {past ? (
            <div className="grid gap-14">
              <Reveal>
                <p className="mono-label text-ink/60">{cp.gallery}</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {gallery.map((src, i) => (
                    <figure key={src} className={`relative rounded-[20px] overflow-hidden bg-ink/5 border border-ink/10 ${i === 0 ? "col-span-2 aspect-[16/10]" : "aspect-[4/5]"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={cp.photo(concert.title, i + 1)} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    </figure>
                  ))}
                </div>
              </Reveal>
              <Reveal>
                <p className="mono-label text-ink/60">{cp.quotes}</p>
                <div className="mt-5 grid gap-6">
                  {cp.quoteList.map((q) => (
                    <blockquote key={q.q} className="border-l-2 border-[var(--ember-500)] pl-5">
                      <p className="font-display italic text-[24px] leading-snug">“{q.q}”</p>
                      <footer className="mt-2 mono-label text-ink/60">{q.who}</footer>
                    </blockquote>
                  ))}
                </div>
              </Reveal>
              <Reveal>
                <div className="glass rounded-[var(--radius-lg)] p-6 md:p-9">
                  <p className="font-display text-[32px] leading-tight">{cp.cta}</p>
                  <button type="button" className="btn btn-primary mt-6" onClick={() => goToForm({})}>{cp.ctaBtn}</button>
                </div>
              </Reveal>
            </div>
          ) : (
            <Reveal className="lg:sticky lg:top-28">
              <p className="mono-label text-num">{cp.register}</p>
              <p className="mt-3 mb-6 text-[17px] text-ink/75 max-w-[44ch]">{cp.registerLead}</p>
              <RegisterCard concert={concert} page />
            </Reveal>
          )}
        </div>
      </section>
    </>
  );
}
