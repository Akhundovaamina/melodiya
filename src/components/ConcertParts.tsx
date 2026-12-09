"use client";
// Konsert: qeydiyyat kartı, bilet və proqram — ana səhifə və konsert səhifəsi eyni komponentdən istifadə edir
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSite } from "@/components/SiteProvider";
import { Barcode } from "@/components/ui";
import { submitConcertRegistration } from "@/lib/submit";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { fmtDate } from "@/lib/format";
import { concertHref } from "@/lib/slug";
import type { Concert as ConcertT, ConcertTrack, Instrument } from "@/types";

const PHONE_RE = /^\+?994\s?\d{2}\s?\d{3}\s?\d{2}\s?\d{2}$|^0\d{2}\s?\d{3}\s?\d{2}\s?\d{2}$/;
export const isPhone = (v: string) => PHONE_RE.test(v.trim().replace(/[-()]/g, " ").replace(/\s+/g, " "));

/** Qalan yer — səhifə keşdən gəlsə də, açılan kimi bazadan təzə say alınır (admin paneldəki ilə eyni funksiya) */
export function useLiveSeats(concert: ConcertT) {
  const [registered, setRegistered] = useState(concert.registered);
  useEffect(() => {
    let off = false;
    supabaseBrowser().rpc("concert_seats_taken", { p_concert: concert.id }).then(({ data, error }: { data: unknown; error: unknown }) => {
      if (!off && !error && data !== null) setRegistered(Number(data));
    });
    return () => { off = true; };
  }, [concert.id]);
  return [registered, setRegistered] as const;
}

export function useCountdown(iso: string, everyMs = 60000) {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const calc = () => setMs(Math.max(0, new Date(iso).getTime() - Date.now()));
    calc();
    const id = setInterval(calc, everyMs);
    return () => clearInterval(id);
  }, [iso, everyMs]);
  return ms;
}

export function RegisterCard({ concert, page = false }: { concert: ConcertT; page?: boolean }) {
  const { t, lang } = useSite();
  const [registered, setRegistered] = useLiveSeats(concert);
  const ms = useCountdown(concert.starts_at);
  const days = ms === null ? null : Math.ceil(ms / 86400000);
  const [mode, setMode] = useState<"idle" | "form" | "ticket">(page ? "form" : "idle");
  const [form, setForm] = useState({ name: "", phone: "", seats: 1 });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [ticket, setTicket] = useState<{ no: string; name: string; seats: number; wait: boolean } | null>(null);

  const left = Math.max(0, concert.seat_limit - registered);
  const full = left === 0;
  const dateStr = fmtDate(concert.starts_at, t.months, lang, true);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!form.name.trim()) er.name = t.form.err.required;
    if (!isPhone(form.phone)) er.phone = t.form.err.phone;
    if (!full && form.seats > left) er.seats = t.concert.tooMany(left);
    setErrors(er);
    if (Object.keys(er).length) return;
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

  if (mode === "ticket" && ticket) {
    return <Ticket ticket={ticket} title={concert.title} date={dateStr} venue={concert.venue} onAgain={() => { setMode(page ? "form" : "idle"); setForm({ name: "", phone: "", seats: 1 }); }} />;
  }

  return (
    <div className="glass rounded-[var(--radius-lg)] p-6 md:p-9">
      {!page && (
        <>
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="mono-label text-ink/60">{t.concert.next}</p>
              <h3 className="mt-3 font-display text-[40px] md:text-[52px] leading-none"><Link href={concertHref(concert.slug)} className="hover:text-num transition-colors">{concert.title}</Link></h3>
            </div>
            <div className="text-right shrink-0">
              <p className="font-display italic text-[34px] md:text-[44px] leading-none text-num">{days === null ? "—" : t.concert.daysLeft(days)}</p>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-px bg-ink/12 rounded-[18px] overflow-hidden">
            <div className="bg-cream/40 p-4"><p className="mono-label text-ink/55">{t.concert.date}</p><p className="mt-1 text-[18px]">{dateStr}</p></div>
            <div className="bg-cream/40 p-4"><p className="mono-label text-ink/55">{t.concert.venue}</p><p className="mt-1 text-[18px]">{concert.venue}</p></div>
          </div>
        </>
      )}
      <div className={page ? "" : "mt-6"}>
        <div className="flex items-baseline justify-between">
          <span className="mono-label text-ink/60">{t.concert.seatsLeft}</span>
          <span className="font-mono"><span className="text-[30px] text-num">{left}</span><span className="text-ink/50"> / {concert.seat_limit}</span></span>
        </div>
        <div className="mt-3 h-[4px] rounded-full bg-ink/12 overflow-hidden">
          <div className="h-full bg-accent rounded-full transition-[width] duration-1000" style={{ width: `${Math.min(100, (registered / Math.max(1, concert.seat_limit)) * 100)}%` }} />
        </div>
      </div>

      {mode === "idle" ? (
        <div className="mt-8 grid gap-3">
          <button type="button" className={`w-full ${full ? "btn btn-outline" : "btn btn-primary"}`} onClick={() => setMode("form")}>
            {full ? t.concert.full : t.concert.register}
          </button>
          <Link href={concertHref(concert.slug)} className="justify-self-center font-mono text-[14px] tracking-[.04em] text-ink/75 hover:text-num transition-colors py-2">{t.concertPage.more}</Link>
        </div>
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
    </div>
  );
}

export function ProgramList({ program, instruments, side = "SIDE A" }: { program: ConcertTrack[]; instruments: Instrument[]; side?: string }) {
  const { t, lang } = useSite();
  const instName = (slug: string) => {
    const i = instruments.find((q) => q.slug === slug);
    return lang === "az" && i ? i.name : t.instrumentText[slug as keyof typeof t.instrumentText]?.name ?? slug;
  };
  return (
    <>
      <p className="mono-label text-ink/60">{t.concert.program} · {side}</p>
      <ol className="mt-5 border-t border-ink/15">
        {program.map((tr, i) => (
          <li key={i} className="grid grid-cols-[64px_1fr] md:grid-cols-[92px_1fr_auto] gap-x-4 items-baseline py-4 border-b border-ink/15 group">
            <span className="font-mono text-[13px] text-ink/50 group-hover:text-num transition-colors">{t.concert.track} {String(i + 1).padStart(2, "0")}</span>
            <span className="font-display text-[24px] md:text-[28px] leading-tight">
              {tr.performer}
              {tr.age !== null && <span className="text-ink/55 italic whitespace-nowrap">, {tr.age} {t.concert.years}</span>}
            </span>
            <span className="col-start-2 md:col-start-auto font-mono text-[13px] text-ink/60 tracking-[.04em]">
              [ {instName(tr.instrument_slug).toLocaleUpperCase(lang)} ] · {tr.is_teacher ? t.concert.teacher : tr.months_studying ? t.concert.studying(tr.months_studying) : ""}
            </span>
          </li>
        ))}
        {!program.length && <li className="py-5 text-ink/60">{t.concertPage.programSoon}</li>}
      </ol>
    </>
  );
}

export function Ticket({ ticket, title, date, venue, onAgain }: { ticket: { no: string; name: string; seats: number; wait: boolean }; title: string; date: string; venue: string; onAgain: () => void }) {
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
              <span className="mono-label text-muted">{t.concert.ticket} · {t.concert.admit(ticket.seats)}</span>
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
