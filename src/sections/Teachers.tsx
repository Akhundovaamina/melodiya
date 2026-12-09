"use client";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { SectionHeading } from "@/components/ui";
import { submitTeacherMessage } from "@/lib/submit";
import { isPhone } from "./Concert";
import type { Instrument, Teacher } from "@/types";

const HEIGHTS = [0, 44, -30, 70, 14, -10, 52]; // kartlar notlar kimi fərqli hündürlükdə

function Portrait({ name, tag, photo, eager = false }: { name: string; tag: string; photo: string | null; eager?: boolean }) {
  const initials = name.split(" ").filter(Boolean).slice(-2).map((x) => x[0]).join("");
  return (
    <div className="relative w-full aspect-[4/5] rounded-[20px] overflow-hidden bg-graphite">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt={name} loading={eager ? "eager" : "lazy"} className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.04]" style={{ transitionTimingFunction: "var(--ease-soft)" }} />
      ) : (
        <span className="absolute left-4 bottom-3 font-display italic text-[44px] leading-none text-ink/70" aria-hidden>{initials}</span>
      )}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/4" style={{ background: "linear-gradient(transparent, rgb(var(--rgb-graphite) / .4))" }} />
    </div>
  );
}

export function Teachers({ teachers, instruments }: { teachers: Teacher[]; instruments: Instrument[] }) {
  const { t, lang } = useSite();
  const [active, setActive] = useState<Teacher | null>(null);
  const instName = (slug: string) => {
    const i = instruments.find((q) => q.slug === slug);
    return lang === "az" && i ? i.name : t.instrumentText[slug as keyof typeof t.instrumentText]?.name ?? slug;
  };
  const loop = [...teachers, ...teachers];

  return (
    <section id="teachers" className="theme-dark relative bg-cream py-28 md:py-40 overflow-hidden" aria-labelledby="teachers-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <SectionHeading id="teachers-title" label={t.teachers.label} title={t.teachers.title} lead={t.teachers.lead} />
      </div>

      <div className="relative mt-16 md:mt-20">
        {/* 5 paralel not xətti */}
        <svg className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-[220px] pointer-events-none" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden>
          {[0, 1, 2, 3, 4].map((l) => (
            <path key={l} d={`M0,${70 + l * 20} C360,${40 + l * 20} 720,${110 + l * 20} 1080,${70 + l * 20} S1440,${50 + l * 20} 1440,${60 + l * 20}`} fill="none" stroke="var(--ash)" strokeOpacity=".4" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>

        {/* Desktop: sonsuz marquee · Mobil: barmaqla sürüşdür */}
        <div className="marquee hidden md:block py-16">
          <ul className="marquee-track flex w-max gap-8 pl-8">
            {loop.map((tc, i) => (
              <li key={`${tc.id}-${i}`} aria-hidden={i >= teachers.length} style={{ transform: `translateY(${HEIGHTS[i % HEIGHTS.length]}px)` }}>
                <TeacherCard tc={tc} instName={instName(tc.instrument_slug)} onOpen={() => setActive(tc)} tabIndex={i >= teachers.length ? -1 : 0} />
              </li>
            ))}
          </ul>
        </div>
        <ul className="md:hidden flex gap-4 overflow-x-auto snap-x snap-mandatory px-5 pb-6 pt-6 [scrollbar-width:none]">
          {teachers.map((tc, i) => (
            <li key={tc.id} className="snap-start shrink-0" style={{ transform: `translateY(${HEIGHTS[i] * 0.4}px)` }}>
              <TeacherCard tc={tc} instName={instName(tc.instrument_slug)} onOpen={() => setActive(tc)} />
            </li>
          ))}
        </ul>
        <p className="md:hidden px-5 mono-label text-ink/60">{t.teachers.drag}</p>
      </div>

      {active && <TeacherModal tc={active} instName={instName(active.instrument_slug)} onClose={() => setActive(null)} />}
    </section>
  );
}

function TeacherCard({ tc, instName, onOpen, tabIndex = 0 }: { tc: Teacher; instName: string; onOpen: () => void; tabIndex?: number }) {
  const { t } = useSite();
  return (
    <button type="button" tabIndex={tabIndex} onClick={onOpen} className="group block w-[240px] md:w-[260px] text-left rounded-[26px] bg-beige border border-ink/[.06] p-3 transition-all duration-700 hover:scale-[1.06] hover:shadow-[var(--shadow-lift)] focus-visible:scale-[1.06]" style={{ transitionTimingFunction: "var(--ease-soft)" }}>
      <Portrait name={tc.name} tag={instName} photo={tc.photo_url} />
      <div className="px-2 pt-4 pb-2">
        <p className="font-display text-[26px] leading-tight group-hover:italic">{tc.name}</p>
        <p className="mt-3 flex items-center flex-wrap gap-2">
          <span className="glass rounded-full px-3 py-1 font-mono text-[12px] tracking-[.06em] text-ink">{instName}</span>
          <span className="text-[15px] text-muted">{t.teachers.exp(tc.experience_years)}</span>
        </p>
      </div>
    </button>
  );
}

function TeacherModal({ tc, instName, onClose }: { tc: Teacher; instName: string; onClose: () => void }) {
  const { t } = useSite();
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const on = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", on);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", on); document.body.style.overflow = ""; };
  }, [onClose]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!form.name.trim()) er.name = t.form.err.required;
    if (!isPhone(form.phone)) er.phone = t.form.err.phone;
    if (!form.message.trim()) er.message = t.form.err.required;
    setErr(er);
    if (Object.keys(er).length) return;
    setState("busy");
    await submitTeacherMessage({ teacher_id: tc.id, ...form });
    setState("sent");
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center p-3 md:p-6" role="dialog" aria-modal="true" aria-labelledby="tm-title">
      <button type="button" className="absolute inset-0 bg-graphite/70 backdrop-blur-sm" aria-label={t.teachers.close} onClick={onClose} />
      <div className="relative w-full max-w-[760px] max-h-[92svh] overflow-y-auto rounded-[var(--radius-lg)] bg-beige border border-ink/10 p-5 md:p-8 grid md:grid-cols-[220px_1fr] gap-6" style={{ boxShadow: "var(--shadow-lift)", animation: "rise-in .7s var(--ease-soft)" }}>
        <button ref={closeRef} type="button" onClick={onClose} className="absolute right-4 top-4 w-11 h-11 rounded-full border border-ink/20 flex items-center justify-center hover:border-ink" aria-label={t.teachers.close}>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" /></svg>
        </button>
        <div className="w-[180px] md:w-full"><Portrait name={tc.name} tag={instName} photo={tc.photo_url} eager /></div>
        <div>
          <h3 id="tm-title" className="font-display text-[38px] leading-none pr-12">{tc.name}</h3>
          <p className="mt-3 flex items-center flex-wrap gap-2"><span className="glass rounded-full px-3 py-1 font-mono text-[12px] tracking-[.06em] text-ink">{instName}</span><span className="text-[15px] text-muted">{t.teachers.exp(tc.experience_years)}</span></p>
          <p className="mt-4 text-[18px] leading-relaxed text-ink/80">{tc.bio}</p>
          <div className="hairline mt-6" />
          {state === "sent" ? (
            <p className="mt-6 font-display italic text-[26px]" role="status">{t.teachers.sent}</p>
          ) : (
            <form onSubmit={send} noValidate className="mt-6 grid gap-3">
              <p className="mono-label text-ink/70">{t.teachers.write}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <input className="field" placeholder={t.concert.name} aria-label={t.concert.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!err.name} />
                  {err.name && <p className="mt-1 text-[14px] text-ink/80"><span className="text-num">↳</span> {err.name}</p>}
                </div>
                <div>
                  <input className="field" type="tel" inputMode="tel" placeholder="+994 50 000 00 00" aria-label={t.concert.phone} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} aria-invalid={!!err.phone} />
                  {err.phone && <p className="mt-1 text-[14px] text-ink/80"><span className="text-num">↳</span> {err.phone}</p>}
                </div>
              </div>
              <textarea className="field min-h-[110px] resize-y" placeholder={t.teachers.message} aria-label={t.teachers.message} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} aria-invalid={!!err.message} />
              {err.message && <p className="-mt-1 text-[14px] text-ink/80">↳ {err.message}</p>}
              <button type="submit" disabled={state === "busy"} className="btn btn-primary justify-self-start">{state === "busy" ? t.form.sending : t.teachers.send}</button>
            </form>
          )}
        </div>
      </div>
      <style>{`@keyframes rise-in{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
