"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import az, { type Dict } from "@/i18n/az";
import en from "@/i18n/en";
import ru from "@/i18n/ru";
import { ensureAudio } from "@/lib/sound";
import type { InstrumentSlug, TrialFormat } from "@/types";

export type Lang = "az" | "en" | "ru";
const DICTS: Record<Lang, Dict> = { az, en, ru };

export interface Prefill {
  instrument?: InstrumentSlug;
  format?: TrialFormat;
  perWeek?: number;
  source?: "play" | "calc" | "list" | "duet";
  nonce: number;
}

interface Ctx {
  lang: Lang;
  t: Dict;
  setLang: (l: Lang) => void;
  sound: boolean;
  setSound: (on: boolean) => void;
  chosen: InstrumentSlug | null;
  setChosen: (s: InstrumentSlug | null) => void;
  prefill: Prefill | null;
  goToForm: (p: Omit<Prefill, "nonce">) => void;
  reducedMotion: boolean;
}

const SiteCtx = createContext<Ctx | null>(null);

function detectLang(): Lang {
  try {
    const saved = localStorage.getItem("mld-lang");
    if (saved === "az" || saved === "en" || saved === "ru") return saved;
  } catch {}
  const langs = typeof navigator !== "undefined" ? navigator.languages ?? [navigator.language] : [];
  for (const l of langs) {
    const p = l.toLowerCase().slice(0, 2);
    if (p === "az") return "az";
    if (p === "ru") return "ru";
    if (p === "en") return "en";
  }
  return "az";
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("az");
  const [sound, setSoundState] = useState(false);
  const [chosen, setChosen] = useState<InstrumentSlug | null>(null);
  const [prefill, setPrefill] = useState<Prefill | null>(null);
  const [reducedMotion, setRM] = useState(false);

  useEffect(() => {
    setLangState(detectLang());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setRM(mq.matches);
    const on = () => setRM(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = DICTS[lang].meta.title;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("mld-lang", l); } catch {}
  }, []);

  const setSound = useCallback((on: boolean) => {
    if (on) ensureAudio();
    setSoundState(on);
  }, []);

  const goToForm = useCallback((p: Omit<Prefill, "nonce">) => {
    const el = document.getElementById("form");
    // Alt səhifədən (məs. konsert səhifəsi) — ana səhifədəki formaya keç
    if (!el) { window.location.href = "/#form"; return; }
    setPrefill({ ...p, nonce: Date.now() });
    requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, []);

  const value = useMemo<Ctx>(() => ({
    lang, t: DICTS[lang], setLang, sound, setSound, chosen, setChosen, prefill, goToForm, reducedMotion,
  }), [lang, setLang, sound, setSound, chosen, prefill, goToForm, reducedMotion]);

  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>;
}

export function useSite() {
  const c = useContext(SiteCtx);
  if (!c) throw new Error("useSite outside SiteProvider");
  return c;
}
