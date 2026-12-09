"use client";
import { useEffect, useRef, useState } from "react";
import { useSite, type Lang } from "./SiteProvider";
import { Logo } from "./ui";
import type { ContactInfo } from "@/types";

const LANGS: Lang[] = ["az", "en", "ru"];

export function SoundToggle({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  const { sound, setSound, t } = useSite();
  return (
    <button
      type="button"
      onClick={() => setSound(!sound)}
      aria-pressed={sound}
      aria-label={sound ? t.nav.soundOff : t.nav.soundOn}
      title={sound ? t.nav.soundOff : t.nav.soundOn}
      className={`relative inline-flex items-center justify-center gap-2 h-11 ${compact ? "w-11" : "px-4"} rounded-full border transition-colors duration-500 border-ink/20 hover:border-ink ${sound ? "!border-accent" : ""}`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
        <path d="M4 9v6h4l5 4V5L8 9H4z" />
        {sound ? (<><path d="M16.5 8.5a5 5 0 0 1 0 7" /><path d="M19 6a8.5 8.5 0 0 1 0 12" /></>) : (<path d="M17 9l5 6M22 9l-5 6" />)}
      </svg>
      {sound && <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-accent" />}
      {!compact && <span className="mono-label !text-[12px]">{sound ? t.sound.on : t.sound.off}</span>}
    </button>
  );
}

const LANG_NAMES: Record<Lang, string> = { az: "Azərbaycan", en: "English", ru: "Русский" };

export function LangSwitch({ up = false }: { dark?: boolean; up?: boolean }) {
  const { lang, setLang, t } = useSite();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.nav.lang}: ${LANG_NAMES[lang]}`}
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center gap-1.5 h-11 pl-4 pr-3 rounded-full border transition-colors duration-500 ${open ? "border-ink" : "border-ink/20 hover:border-ink"}`}
      >
        <span className="font-mono text-[13px] tracking-[.08em]">{lang.toUpperCase()}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={`transition-transform duration-500 ${open ? "rotate-180" : ""}`}><path d="M2 4.5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
      </button>
      <ul
        role="listbox"
        aria-label={t.nav.lang}
        className={`glass absolute right-0 ${up ? "bottom-full mb-2" : "top-full mt-2"} min-w-[180px] rounded-[18px] p-1.5 transition-all duration-300 ${open ? "opacity-100 visible translate-y-0" : `opacity-0 invisible ${up ? "translate-y-1" : "-translate-y-1"}`}`}
        style={{ backdropFilter: "blur(20px)" }}
      >
        {LANGS.map((l) => (
          <li key={l}>
            <button
              type="button"
              role="option"
              aria-selected={lang === l}
              onClick={() => { setLang(l); setOpen(false); }}
              className={`w-full flex items-center justify-between gap-4 h-11 px-3 rounded-[12px] text-[16px] transition-colors ${lang === l ? "bg-ink/10" : "hover:bg-ink/5"}`}
            >
              <span>{LANG_NAMES[l]}</span>
              <span className={`font-mono text-[12px] tracking-[.08em] ${lang === l ? "text-num" : "text-muted"}`}>{l.toUpperCase()}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Header({ home = true }: { home?: boolean }) {
  const { t, goToForm } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 24);
      // Header dark bölmənin (Konsert, Footer) üstündədirsə, dark glass-a keçir
      const y = 44;
      setDark(["top", "play", "concert", "teachers", "form", "site-footer"].some((id) => {
        const r = document.getElementById(id)?.getBoundingClientRect();
        return !!r && r.top <= y && r.bottom >= y;
      }));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const base = home ? "" : "/";
  const links = [
    { href: `${base}#instruments`, label: t.nav.instruments },
    { href: `${base}#concert`, label: t.nav.concerts },
    { href: `${base}#teachers`, label: t.nav.teachers },
    { href: `${base}#prices`, label: t.nav.prices },
    { href: `${base}#faq`, label: t.nav.faq },
  ];

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] btn btn-primary">{t.nav.skip}</a>
      <header className={`${dark && !open ? "theme-dark" : "theme-light"} fixed top-0 inset-x-0 z-50 transition-all duration-700 ${scrolled ? "py-2.5" : "py-4"}`}>
        <div className={`mx-auto max-w-[1360px] px-3 md:px-5`}>
          <div className={`flex items-center gap-4 rounded-[24px] px-4 md:px-6 h-[64px] transition-all duration-700 ${scrolled ? "glass" : "border border-transparent"} text-ink`}>
            <a href={home ? "#top" : "/"} className="shrink-0" aria-label="Melodiya"><Logo size={30} /></a>
            <nav aria-label="Main" className="hidden lg:flex items-center gap-7 ml-8">
              {links.map((l) => (
                <a key={l.href} href={l.href} className={`relative text-[16px] transition-colors text-ink/80 hover:text-ink after:absolute after:left-0 after:-bottom-1 after:h-px after:w-full after:bg-accent after:scale-x-0 after:origin-left hover:after:scale-x-100 after:transition-transform after:duration-500`}>
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-2.5">
              <div className="hidden md:block"><LangSwitch /></div>
              <SoundToggle compact />
              <button type="button" onClick={() => goToForm({})} className="btn btn-primary hidden md:inline-flex !min-h-11 !px-5 !text-[15px]">{t.nav.cta}</button>
              <button type="button" className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-ink/20`} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t.nav.close : t.nav.menu} onClick={() => setOpen(!open)}>
                <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" aria-hidden>
                  {open ? <path d="M6 6l12 12M18 6L6 18" /> : <><path d="M4 9h16" /><path d="M4 15h11" /></>}
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobil menyu */}
      <div id="mobile-menu" className={`theme-light lg:hidden fixed inset-0 z-40 bg-cream transition-all duration-700 ${open ? "opacity-100 visible" : "opacity-0 invisible"}`} style={{ transitionTimingFunction: "var(--ease-soft)" }}>
        <div className="pt-28 px-6 flex flex-col h-full">
          <nav aria-label="Mobile" className="flex flex-col">
            {links.map((l, i) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-4 border-b border-ink/10 font-display text-[40px] leading-none">
                <span className="mono-label text-num">{String(i + 1).padStart(2, "0")}</span>{l.label}
              </a>
            ))}
          </nav>
          <div className="mt-8 flex items-center gap-3"><LangSwitch /><SoundToggle /></div>
        </div>
      </div>
    </>
  );
}

export function MobileBar({ contact }: { contact: ContactInfo }) {
  const { t, goToForm } = useSite();
  return (
    <div className="theme-dark md:hidden fixed bottom-0 inset-x-0 z-40 p-2.5 pb-[max(10px,env(safe-area-inset-bottom))]">
      <div className="rounded-[22px] grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] gap-1.5 p-1.5 border border-[rgb(var(--rgb-paper)/.12)]" style={{ background: "rgb(var(--rgb-graphite) / .88)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", boxShadow: "0 18px 40px -18px rgb(var(--rgb-graphite) / .6)" }}>
        <button type="button" onClick={() => goToForm({})} className="btn btn-primary !min-h-12 !px-3 !text-[15px]">{t.mobileBar.trial}</button>
        <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener" className="btn btn-outline !min-h-12 !px-2 !text-[15px] !gap-1.5">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20z" /><path d="M9 9.5c.3 2 2.5 4.2 4.5 4.5l1-1 2 1-.5 1.5c-3 .5-8-4.5-7.5-7.5l1.5-.5 1 2-1 1" /></svg>
          {t.mobileBar.whatsapp}
        </a>
        <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="btn btn-outline !min-h-12 !px-2 !text-[15px] !gap-1.5">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
          {t.mobileBar.call}
        </a>
      </div>
    </div>
  );
}
