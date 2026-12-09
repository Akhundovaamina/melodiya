"use client";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { SectionHeading, Barcode, Reveal, Sparkle } from "@/components/ui";
import { submitConcertRegistration } from "@/lib/submit";
import { fmtDate } from "@/lib/format";
import type { Concert as ConcertT, Instrument, PastConcert } from "@/types";

const PHONE_RE = /^\+?994\s?\d{2}\s?\d{3}\s?\d{2}\s?\d{2}$|^0\d{2}\s?\d{3}\s?\d{2}\s?\d{2}$/;
export const isPhone = (v: string) => PHONE_RE.test(v.trim().replace(/[-()]/g, " ").replace(/\s+/g, " "));


export function Concert({ concert, past, instruments }: { concert: ConcertT | null; past: PastConcert[]; instruments: Instrument[] }) {
  const { t, lang, reducedMotion } = useSite();
  const [registered, setRegistered] = useState(concert?.registered ?? 0);
  const [days, setDays] = useState<number | null>(null);
  const [mode, setMode] = useState<"idle" | "form" | "ticket">("idle");
  const [form, setForm] = useState({ name: "", phone: "", seats: 1 });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [ticket, setTicket] = useState<{ no: string; name: string; seats: number; wait: boolean } | null>(null);

  useEffect(() => {
    if (!concert) return;
    const calc = () => setDays(Math.max(0, Math.ceil((new Date(concert.starts_at).getTime() - Date.now()) / 86400000)));
    calc();
    const id = setInterval(calc, 60000);
    return () => clearInterval(id);
  }, [concert]);

  const left = concert ? Math.max(0, concert.seat_limit - registered) : 0;
  const full = left === 0;
  const instName = (slug: string) => {
    const i = instruments.find((q) => q.slug === slug);
    return lang === "az" && i ? i.name : t.instrumentText[slug as keyof typeof t.instrumentText]?.name ?? slug;
  };
  const dateStr = concert ? fmtDate(concert.starts_at, t.months, lang, true) : "";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!form.name.trim()) er.name = t.form.err.required;
    if (!isPhone(form.phone)) er.phone = t.form.err.phone;
    if (!full && form.seats > left) er.seats = t.concert.tooMany(left);
    setErrors(er);
    if (Object.keys(er).length || !concert) return;
    setBusy(true);
    try {
      const res = await submitConcertRegistration({ concert_id: concert.id, name: form.name.trim(), phone: form.phone.trim(), seats: form.seats, waitlist: full });
      setRegistered(concert.seat_limit - res.seatsLeft);
      setTicket({ no: res.ticket, name: form.name.trim(), seats: form.seats, wait: res.waitlist });
      setMode("ticket");
    } catch {
      setErrors({ form: t.form.err.generic });
    } finally { setBusy(false); }
  }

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
            {/* Glass kart — konsert */}
            <Reveal>
              <div className={mode === "ticket" ? "" : "glass rounded-[var(--radius-lg)] p-6 md:p-9"}>
                {mode !== "ticket" ? (
                  <>
                    <div className="flex items-start justify-between gap-6">
                      <div>
                        <p className="mono-label text-ink/60">{t.concert.next}</p>
                        <h3 className="mt-3 font-display text-[40px] md:text-[52px] leading-none">{concert.title}</h3>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-display italic text-[34px] md:text-[44px] leading-none text-num">{days === null ? "—" : t.concert.daysLeft(days)}</p>
                      </div>
                    </div>
                    <div className="mt-8 grid grid-cols-2 gap-px bg-ink/12 rounded-[18px] overflow-hidden">
                      <div className="bg-cream/40 p-4"><p className="mono-label text-ink/55">{t.concert.date}</p><p className="mt-1 text-[18px]">{dateStr}</p></div>
                      <div className="bg-cream/40 p-4"><p className="mono-label text-ink/55">{t.concert.venue}</p><p className="mt-1 text-[18px]">{concert.venue}</p></div>
                    </div>
                    <div className="mt-6">
                      <div className="flex items-baseline justify-between">
                        <span className="mono-label text-ink/60">{t.concert.seatsLeft}</span>
                        <span className="font-mono"><span className="text-[30px] text-num">{left}</span><span className="text-ink/50"> {t.concert.of} {concert.seat_limit}</span></span>
                      </div>
                      <div className="mt-3 h-[4px] rounded-full bg-ink/12 overflow-hidden">
                        <div className="h-full bg-accent rounded-full transition-[width] duration-1000" style={{ width: `${(registered / concert.seat_limit) * 100}%` }} />
                      </div>
                    </div>

                    {mode === "idle" ? (
                      <button type="button" className={`mt-8 w-full ${full ? "btn btn-outline" : "btn btn-primary"}`} onClick={() => setMode("form")}>
                        {full ? t.concert.full : t.concert.register}
                      </button>
                    ) : (
                      <form onSubmit={submit} noValidate className="mt-8 grid gap-3">
                        {full && <p className="text-[16px] text-ink/80">{t.concert.full}</p>}
                        <label className="grid gap-1.5">
                          <span className="text-[15px] text-ink/70">{t.concert.name}</span>
                          <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" aria-invalid={!!errors.name} />
                          {errors.name && <span className="text-[15px] text-peach">{errors.name}</span>}
                        </label>
                        <label className="grid gap-1.5">
                          <span className="text-[15px] text-ink/70">{t.concert.phone}</span>
                          <input className="field" type="tel" inputMode="tel" placeholder="+994 50 000 00 00" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" aria-invalid={!!errors.phone} />
                          {errors.phone && <span className="text-[15px] text-peach">{errors.phone}</span>}
                        </label>
                        <fieldset className="grid gap-1.5">
                          <legend className="text-[15px] text-ink/70 mb-1.5">{t.concert.seats}</legend>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4].map((n) => (
                              <button key={n} type="button" aria-pressed={form.seats === n} onClick={() => setForm({ ...form, seats: n })} className={`w-14 h-12 rounded-[14px] font-mono text-[17px] border transition-all duration-500 ${form.seats === n ? "bg-ink text-cream border-ink" : "border-ink/20 text-ink hover:border-ink/60"}`}>{n}</button>
                            ))}
                          </div>
                          {errors.seats && <span className="text-[15px] text-peach">{errors.seats}</span>}
                        </fieldset>
                        {errors.form && <p className="text-peach text-[15px]">{errors.form}</p>}
                        <button type="submit" disabled={busy} className="btn btn-primary mt-3">{busy ? t.form.sending : full ? t.concert.submitWait : t.concert.submit}</button>
                      </form>
                    )}
                  </>
                ) : ticket && (
                  <Ticket ticket={ticket} title={concert.title} date={dateStr} venue={concert.venue} onAgain={() => { setMode("idle"); setForm({ name: "", phone: "", seats: 1 }); }} />
                )}
              </div>
            </Reveal>

            {/* Proqram — trek siyahısı */}
            <Reveal delay={150}>
              <p className="mono-label text-ink/60">{t.concert.program} · SIDE A</p>
              <ol className="mt-5 border-t border-ink/15">
                {concert.program.map((tr, i) => (
                  <li key={i} className="grid grid-cols-[64px_1fr] md:grid-cols-[92px_1fr_auto] gap-x-4 items-baseline py-4 border-b border-ink/15 group">
                    <span className="font-mono text-[13px] text-ink/50 group-hover:text-num transition-colors">{t.concert.track} {String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-[24px] md:text-[28px] leading-tight">
                      {tr.performer}
                      {tr.age !== null && <span className="text-ink/55 italic whitespace-nowrap">, {tr.age} {t.concert.years}</span>}
                    </span>
                    <span className="col-start-2 md:col-start-auto font-mono text-[13px] text-ink/60 tracking-[.04em]">
                      [ {instName(tr.instrument_slug).toUpperCase()} ] · {tr.is_teacher ? t.concert.teacher : tr.months_studying ? t.concert.studying(tr.months_studying) : ""}
                    </span>
                  </li>
                ))}
              </ol>

              <p className="mt-14 mono-label text-ink/60">{t.concert.past}</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {past.map((pc, i) => (
                  <figure key={pc.id} className="group relative rounded-[20px] overflow-hidden aspect-[4/5] bg-ink/5 border border-ink/10">
                    {pc.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={pc.image} alt={pc.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.05]" style={{ transitionTimingFunction: "var(--ease-soft)" }} />
                    )}
                    {pc.image && <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 35%, rgb(var(--rgb-graphite) / .88))" }} />}
                    {!pc.image && <div className="absolute inset-0" aria-hidden style={{ background: i % 2 ? "radial-gradient(80% 60% at 30% 30%, rgb(var(--rgb-ember-700) / .35), transparent)" : "radial-gradient(70% 60% at 60% 40%, rgb(var(--rgb-ember-300) / .25), transparent)" }} />}
                    <figcaption className="absolute inset-x-0 bottom-0 p-4">
                      <p className="mono-label text-ink/70">{fmtDate(pc.date + "T12:00:00+04:00", t.months, lang, false, true)}</p>
                      <p className="font-display text-[22px] leading-tight mt-1">{pc.title}</p>
                      <p className="text-[14px] text-ink/75 mt-1">{pc.caption}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
}

function Ticket({ ticket, title, date, venue, onAgain }: { ticket: { no: string; name: string; seats: number; wait: boolean }; title: string; date: string; venue: string; onAgain: () => void }) {
  const { t, reducedMotion } = useSite();
  const card = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, px: 50, py: 30 });
  const onMove = (e: React.PointerEvent) => {
    if (reducedMotion || e.pointerType !== "mouse") return;
    const r = card.current!.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    setTilt({ x: (0.5 - py) * 7, y: (px - 0.5) * 9, px: px * 100, py: py * 100 });
  };
  const reset = () => setTilt({ x: 0, y: 0, px: 50, py: 30 });

  if (ticket.wait) {
    return (
      <div className="glass rounded-[var(--radius-lg)] p-6 md:p-9">
        <p className="font-mono text-[13px] tracking-[.06em] text-num">{t.concert.ticketNo} {ticket.no}</p>
        <p className="mt-4 font-display text-[32px] leading-tight">{t.concert.waitDone}</p>
        <button type="button" className="btn btn-outline mt-8" onClick={onAgain}>{t.concert.another}</button>
      </div>
    );
  }
  return (
    <div className="reveal is-in">
      <div className="relative" style={{ perspective: "1200px" }}>
        {/* Şüşənin arxasında köz işıltısı */}
        <div aria-hidden className="absolute -inset-6 pointer-events-none">
          <div className="absolute left-[8%] top-[6%] w-[55%] aspect-square rounded-full blur-2xl" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-500) / .55), transparent)" }} />
          <div className="absolute right-[4%] bottom-[2%] w-[48%] aspect-square rounded-full blur-2xl" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-300) / .45), transparent)" }} />
        </div>
        <div
          ref={card}
          onPointerMove={onMove}
          onPointerLeave={reset}
          className="glass relative rounded-[28px] overflow-hidden"
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, transition: "transform .6s var(--ease-soft)", transformStyle: "preserve-3d" }}
        >
          {/* parıltı */}
          <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(420px circle at ${tilt.px}% ${tilt.py}%, rgb(var(--rgb-paper) / .12), transparent 60%)` }} />
          <div className="relative p-6 md:p-8">
            <div className="flex items-center justify-between gap-4">
              <span className="mono-label text-muted">{t.concert.ticket} · ADMIT {ticket.seats}</span>
              <span className="font-mono text-[13px] tracking-[.06em] text-num">{ticket.no}</span>
            </div>
            <p className="mt-6 font-display text-[44px] md:text-[52px] leading-[.95]">{title}</p>
            <p className="mt-2 font-display italic text-[22px] text-ink/70">Melodiya</p>
            <dl className="mt-8 grid grid-cols-2 gap-px rounded-[18px] overflow-hidden bg-ink/10">
              {[[t.concert.guest, ticket.name], [t.concert.seatsT, String(ticket.seats)], [t.concert.date, date], [t.concert.venue, venue]].map(([k, v]) => (
                <div key={k} className="bg-cream/40 p-4"><dt className="mono-label text-muted">{k}</dt><dd className="mt-1 text-[18px]">{v}</dd></div>
              ))}
            </dl>
          </div>
          {/* perforasiya */}
          <div className="relative h-7 flex items-center" aria-hidden>
            <span className="absolute -left-3.5 w-7 h-7 rounded-full bg-cream border border-ink/12" />
            <span className="flex-1 mx-6 border-t border-dashed border-ink/25" />
            <span className="absolute -right-3.5 w-7 h-7 rounded-full bg-cream border border-ink/12" />
          </div>
          <div className="relative px-6 md:px-8 pt-3 pb-7 flex items-end gap-6">
            <div className="flex-1">
              <Barcode code={ticket.no} color="var(--c-ink)" className="w-full opacity-85" height={58} />
              <p className="mt-2 font-mono text-[12px] tracking-[.3em] text-muted">{ticket.no.replace(/-/g, " ")}</p>
            </div>
            <span className="font-display italic text-[40px] leading-none text-num" aria-hidden>♪</span>
          </div>
        </div>
      </div>
      <p className="mt-6 text-[16px] text-ink/75">{t.concert.ticketNote}</p>
      <button type="button" className="btn btn-outline mt-5" onClick={onAgain}>{t.concert.another}</button>
    </div>
  );
}
