"use client";
import { useEffect, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { SectionHeading, Sparkle } from "@/components/ui";
import { submitTrialRequest } from "@/lib/submit";
import { isPhone } from "./Concert";
import type { AgeGroup, AgeGroupItem, Instrument, InstrumentSlug, TrialFormat } from "@/types";
import { instText } from "@/lib/inst";
import az from "@/i18n/az"; // admin AZ dilindədir — vaxt AZ mətni ilə saxlanılır


export function TrialForm({ instruments, ageGroups }: { instruments: Instrument[]; ageGroups: AgeGroupItem[] }) {
  const { t, lang, prefill } = useSite();
  const [forWhom, setForWhom] = useState<"self" | "child">("self");
  const [f, setF] = useState({ name: "", phone: "", childName: "", childAge: "", ageGroup: "" as AgeGroup | "", instrument: "" as InstrumentSlug | "" | "unsure", time: "", format: "individual" as TrialFormat, perWeek: 2, consent: false });
  const [err, setErr] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [flash, setFlash] = useState(false);
  const [source, setSource] = useState<string | undefined>();

  useEffect(() => {
    if (!prefill) return;
    setF((s) => ({
      ...s,
      instrument: prefill.instrument ?? s.instrument,
      format: prefill.format ?? s.format,
      perWeek: prefill.perWeek ?? s.perWeek,
    }));
    setSource(prefill.source);
    setState((st) => (st === "done" ? "idle" : st));
    setFlash(true);
    const id = setTimeout(() => setFlash(false), 2200);
    return () => clearTimeout(id);
  }, [prefill]);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => { setF((s) => ({ ...s, [k]: v })); setErr((e) => ({ ...e, [k]: "" })); };

  function onChildAge(v: string) {
    const n = parseInt(v, 10);
    setF((s) => ({ ...s, childAge: v, ageGroup: !isNaN(n) ? (ageGroups.find((g) => n >= g.min_age && n <= (g.max_age ?? 200))?.code ?? s.ageGroup) : s.ageGroup }));
    setErr((e) => ({ ...e, childAge: "" }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.name.trim()) er.name = t.form.err.required;
    if (!isPhone(f.phone)) er.phone = t.form.err.phone;
    if (forWhom === "child") {
      if (!f.childName.trim()) er.childName = t.form.err.required;
      const n = parseInt(f.childAge, 10);
      if (isNaN(n)) er.childAge = t.form.err.required; else if (n < 7) er.childAge = t.form.err.age;
    }
    if (!f.ageGroup) er.ageGroup = t.form.err.required;
    if (!f.time) er.time = t.form.err.required;
    if (!f.consent) er.consent = t.form.err.consent;
    setErr(er);
    if (Object.keys(er).length) {
      const first = Object.keys(er)[0];
      document.getElementById(`tf-${first}`)?.focus();
      return;
    }
    setState("busy");
    try {
      await submitTrialRequest({
        for_whom: forWhom, name: f.name.trim(), phone: f.phone.trim(),
        child_name: forWhom === "child" ? f.childName.trim() : undefined,
        child_age: forWhom === "child" ? parseInt(f.childAge, 10) : undefined,
        age_group: f.ageGroup as AgeGroup,
        instrument_slug: f.instrument === "unsure" ? "" : f.instrument,
        preferred_time: az.form.times[Number(f.time)] ?? f.time, format: f.format, lessons_per_week: f.perWeek, consent: f.consent,
      });
      setState("done");
    } catch { setState("error"); }
  }

  const E = ({ k }: { k: string }) => (err[k] ? <p className="mt-1.5 text-[15px] text-ink/85" id={`tf-${k}-err`}><span className="text-num" aria-hidden>↳ </span>{err[k]}</p> : null);
  const instOpts = instruments.map((i) => ({ v: i.slug, l: instText(t, lang, i).name }));

  return (
    <section id="form" className="theme-dark relative bg-cream py-28 md:py-40 overflow-hidden scroll-mt-20" aria-labelledby="form-title">
      {/* Glass-ın arxasında yumşaq işıq */}
      <div aria-hidden className="absolute right-[-10%] top-[20%] w-[60vw] h-[60vw] max-w-[820px] max-h-[820px] rounded-full" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-500) / .38), rgb(var(--rgb-ember-700) / .14) 60%, transparent)" }} />
      <div aria-hidden className="absolute left-[-15%] bottom-[-10%] w-[50vw] h-[50vw] max-w-[700px] max-h-[700px] rounded-full" style={{ background: "radial-gradient(closest-side, rgb(var(--rgb-ember-300) / .22), transparent)" }} />
      <Sparkle size={16} className="absolute left-[10%] top-[18%]" />

      <div className="relative mx-auto max-w-[1360px] px-5 md:px-10 grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16">
        <SectionHeading id="form-title" label={t.form.label} title={t.form.title} titleItalic={t.form.titleB} lead={t.form.lead} />

        <div className="glass rounded-[var(--radius-lg)] p-5 md:p-9 lg:mt-24">
          {state === "done" ? (
            <div className="py-10 md:py-16 text-center" role="status">
              <div className="mx-auto w-20 h-20 rounded-full bg-accent flex items-center justify-center font-display text-[40px] text-graphite shadow-[0_0_0_14px_rgb(var(--rgb-ember-300)/.25)]" aria-hidden>♪</div>
              <p className="mt-10 font-display text-[clamp(34px,4vw,52px)] leading-tight">{t.form.successA}<br /><em className="italic">{t.form.successB}</em></p>
              <p className="mt-5 text-[18px] text-ink/70">{t.form.successText}</p>
              <button type="button" className="btn btn-outline mt-8" onClick={() => { setState("idle"); setF((s) => ({ ...s, name: "", phone: "", childName: "", childAge: "", consent: false })); }}>{t.form.again}</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-6">
              <fieldset>
                <legend className="mono-label text-ink/70 mb-3">{t.form.forWho}</legend>
                <div className="grid grid-cols-2 gap-2 p-1.5 rounded-full bg-beige" role="radiogroup">
                  {(["self", "child"] as const).map((w) => (
                    <button key={w} type="button" role="radio" aria-checked={forWhom === w} onClick={() => { setForWhom(w); setF((s) => ({ ...s, ageGroup: "" })); }} className={`h-12 rounded-full text-[16px] transition-all duration-500 ${forWhom === w ? "bg-ink text-cream" : "text-ink/75 hover:text-ink"}`}>
                      {w === "self" ? t.form.self : t.form.child}
                    </button>
                  ))}
                </div>
              </fieldset>

              {forWhom === "child" && (
                <div className="grid sm:grid-cols-[1fr_140px] gap-3">
                  <label className="grid gap-1.5"><span className="text-[15px] text-ink/70">{t.form.childName}</span>
                    <input id="tf-childName" className="field" value={f.childName} onChange={(e) => set("childName", e.target.value)} aria-invalid={!!err.childName} aria-describedby={err.childName ? "tf-childName-err" : undefined} /><E k="childName" /></label>
                  <label className="grid gap-1.5"><span className="text-[15px] text-ink/70">{t.form.childAge}</span>
                    <input id="tf-childAge" className="field" type="number" inputMode="numeric" min={7} max={17} value={f.childAge} onChange={(e) => onChildAge(e.target.value)} aria-invalid={!!err.childAge} aria-describedby={err.childAge ? "tf-childAge-err" : undefined} /><E k="childAge" /></label>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <label className="grid gap-1.5"><span className="text-[15px] text-ink/70">{forWhom === "child" ? t.form.parentName : t.form.name}</span>
                  <input id="tf-name" className="field" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!err.name} aria-describedby={err.name ? "tf-name-err" : undefined} /><E k="name" /></label>
                <label className="grid gap-1.5"><span className="text-[15px] text-ink/70">{forWhom === "child" ? t.form.parentPhone : t.form.phone}</span>
                  <input id="tf-phone" className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="+994 50 000 00 00" value={f.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!err.phone} aria-describedby={err.phone ? "tf-phone-err" : undefined} /><E k="phone" /></label>
              </div>

              <fieldset>
                <legend className="text-[15px] text-ink/70 mb-2">{t.form.ageGroup}</legend>
                <div className="flex flex-wrap gap-2" id="tf-ageGroup" tabIndex={-1}>
                  {ageGroups.filter((g) => (forWhom === "child" ? g.min_age < 18 : true)).map(({ code: a, label }) => (
                    <button key={a} type="button" aria-pressed={f.ageGroup === a} onClick={() => set("ageGroup", a)} className="chip font-mono">{label}</button>
                  ))}
                </div>
                <E k="ageGroup" />
              </fieldset>

              <label className="grid gap-1.5">
                <span className="text-[15px] text-ink/70 flex items-center gap-2 flex-wrap">{t.form.instrument}
                  {source === "play" && f.instrument && f.instrument !== "unsure" && <span className="font-mono text-[12px] tracking-[.04em] rounded-full bg-ink text-cream px-2.5 py-0.5">♪ {t.form.fromPlay}</span>}
                </span>
                <select id="tf-instrument" className="field" value={f.instrument} onChange={(e) => set("instrument", e.target.value as InstrumentSlug)} style={flash ? { borderColor: "var(--c-num)", boxShadow: "0 0 0 6px rgb(var(--rgb-ember-300) / .35)" } : undefined}>
                  <option value="">{t.form.choose}</option>
                  {instOpts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
                  <option value="unsure">{t.form.notSure}</option>
                </select>
              </label>

              <fieldset>
                <legend className="text-[15px] text-ink/70 mb-2">{t.form.format}</legend>
                <div className="flex flex-wrap gap-2 items-center">
                  {(["individual", "group", "duet"] as TrialFormat[]).map((fm) => (
                    <button key={fm} type="button" aria-pressed={f.format === fm} onClick={() => set("format", fm)} className="chip">{t.formats[fm]}</button>
                  ))}
                  {source === "calc" && <span className="font-mono text-[13px] text-ink/60 ml-1">· {t.form.perWeek(f.perWeek)}</span>}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-[15px] text-ink/70 mb-2">{t.form.time}</legend>
                <div className="flex flex-wrap gap-2" id="tf-time" tabIndex={-1}>
                  {t.form.times.map((tm, i) => (
                    <button key={i} type="button" aria-pressed={f.time === String(i)} onClick={() => set("time", String(i))} className="chip">{tm}</button>
                  ))}
                </div>
                <E k="time" />
              </fieldset>

              <label className="flex items-start gap-3 cursor-pointer">
                <input id="tf-consent" type="checkbox" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 w-6 h-6 shrink-0 accent-[var(--ember-500)]" aria-invalid={!!err.consent} aria-describedby={err.consent ? "tf-consent-err" : undefined} />
                <span className="text-[16px] leading-snug text-ink/80">{t.form.consent}</span>
              </label>
              <E k="consent" />

              {state === "error" && <p className="rounded-[14px] bg-beige p-4 text-[16px] border border-ink/10" role="alert">{t.form.err.generic}</p>}

              <button type="submit" disabled={state === "busy"} className="btn btn-primary w-full !min-h-[58px] !text-[18px]">{state === "busy" ? t.form.sending : t.form.submit}</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
