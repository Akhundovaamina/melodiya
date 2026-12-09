"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui";

import { Icon } from "./icons";

const NAV = [
  { href: "/admin", l: "Dashboard", i: Icon.dash },
  { href: "/admin/requests", l: "Müraciətlər", i: Icon.inbox },
  { href: "/admin/concerts", l: "Konsertlər", i: Icon.ticket },
  { href: "/admin/content", l: "Məzmun", i: Icon.layers },
  { href: "/admin/messages", l: "Mesajlar", i: Icon.mail },
  { href: "/admin/password", l: "Şifrəni dəyiş", i: Icon.key },
];

/* ---------- Sidebar + mobil hamburger ---------- */
export function AdminShell({ email, signOut, children }: { email: string; signOut: () => Promise<void>; children: React.ReactNode }) {
  const p = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [p]);

  const side = (
    <div className="flex flex-col h-full p-4 gap-6">
      <div className="px-2 pt-2 theme-dark">
        <Logo size={30} />
        <p className="mt-2 font-mono text-[11px] tracking-[.12em] text-[var(--ash)]">ADMİN PANEL</p>
      </div>
      <nav aria-label="Admin" className="grid gap-1">
        {NAV.map((x) => {
          const active = x.href === "/admin" ? p === "/admin" : p.startsWith(x.href);
          return (
            <Link key={x.href} href={x.href} aria-current={active ? "page" : undefined} className="a-nav-item">
              <span className={active ? "text-[var(--ember-500)]" : ""}>{x.i}</span>{x.l}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto grid gap-1 border-t border-[var(--line-dark)] pt-4">
        <p className="px-4 pb-2 font-mono text-[12px] text-[var(--ash)] break-all">{email}</p>
        <a href="/" target="_blank" rel="noopener" className="a-nav-item">{Icon.ext}Sayta bax ↗</a>
        <form action={signOut}><button className="a-nav-item w-full flex items-center gap-3 h-11 px-4 rounded-[10px] text-[15px] text-[rgb(var(--rgb-paper)/.72)] hover:text-[var(--paper)] hover:bg-[rgb(var(--rgb-paper)/.04)]">{Icon.out}Çıxış</button></form>
      </div>
    </div>
  );

  return (
    <div className="admin lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="a-side hidden lg:block sticky top-0 h-screen">{side}</aside>

      {/* Mobil üst panel */}
      <div className="a-side lg:hidden sticky top-0 z-40 flex items-center justify-between h-16 px-4 theme-dark">
        <Logo size={26} />
        <button type="button" className="a-icon-btn !text-[var(--paper)]" aria-label={open ? "Menyunu bağla" : "Menyunu aç"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? Icon.close : Icon.menu}</button>
      </div>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <button type="button" aria-label="Bağla" className="absolute inset-0 bg-[rgb(var(--rgb-graphite)/.5)]" onClick={() => setOpen(false)} />
          <aside className="a-side absolute left-0 top-0 bottom-0 w-[280px]">{side}</aside>
        </div>
      )}

      <main className="min-w-0 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}

/* ---------- ⋯ sətir menyusu ---------- */
export function RowMenu({ children, label = "Əməliyyatlar" }: { children: React.ReactNode; label?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) ref.current.open = false; };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  return (
    <details ref={ref} className="a-menu inline-block">
      <summary className="a-icon-btn" aria-label={label}>{Icon.more}</summary>
      <div className="a-menu-pop grid gap-0.5">{children}</div>
    </details>
  );
}

/** Menyu bəndi: server action-u çağıran kiçik forma */
export function MenuAction({ action, fields, children, danger }: { action: (f: FormData) => Promise<void>; fields: Record<string, string>; children: React.ReactNode; danger?: boolean }) {
  return (
    <form action={action}>
      {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button className={`a-menu-item ${danger ? "danger" : ""}`}>{children}</button>
    </form>
  );
}

/** Silmə — basanda təsdiq soruşur (brauzer dialoqu olmadan) */
export function ConfirmButton({ action, id, label, confirm, extra, asMenuItem }: { action: (f: FormData) => Promise<void>; id: string; label: string; confirm: string; extra?: Record<string, string>; asMenuItem?: boolean }) {
  const [ask, setAsk] = useState(false);
  return (
    <form action={action} className={asMenuItem ? "" : "inline-flex"}>
      <input type="hidden" name="id" value={id} />
      {extra && Object.entries(extra).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {!ask ? (
        <button type="button" className={asMenuItem ? "a-menu-item danger" : "a-btn-del"} onClick={() => setAsk(true)}>{label}</button>
      ) : (
        <div className={`grid gap-2 ${asMenuItem ? "p-2" : ""} max-w-[240px]`}>
          <p className="text-[13px] leading-snug text-[var(--ember-900)]">{confirm}</p>
          <div className="flex gap-2">
            <button type="submit" className="a-btn a-btn-sm">Bəli, sil</button>
            <button type="button" className="a-btn-2 a-btn-sm" onClick={() => setAsk(false)}>Ləğv et</button>
          </div>
        </div>
      )}
    </form>
  );
}

/** Status: badge görünüşlü seçim, dəyişəndə dərhal yadda saxlanır */
const STATUS_STYLE: Record<string, string> = {
  new: "bg-[var(--ember-500)] text-[var(--graphite)] border-transparent",
  called: "bg-[var(--ember-100)] text-[var(--ember-900)] border-transparent",
  scheduled: "bg-[var(--graphite-2)] text-[var(--paper)] border-transparent",
  enrolled: "bg-transparent text-[var(--slate)] border-[var(--stone)]",
};
export function StatusSelect({ action, id, value, options }: { action: (f: FormData) => Promise<void>; id: string; value: string; options: { v: string; l: string }[] }) {
  const ref = useRef<HTMLFormElement>(null);
  const [v, setV] = useState(value);
  return (
    <form ref={ref} action={action}>
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`st-${id}`}>Status</label>
      <select
        id={`st-${id}`}
        name="status"
        value={v}
        onChange={(e) => { setV(e.target.value); requestAnimationFrame(() => ref.current?.requestSubmit()); }}
        className={`h-[28px] pl-3 pr-7 rounded-full border font-mono text-[12px] tracking-[.04em] cursor-pointer appearance-none bg-no-repeat ${STATUS_STYLE[v]}`}
        style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6'><path d='M1 1l4 4 4-4' stroke='%238A8A86' fill='none' stroke-width='1.4'/></svg>\")", backgroundPosition: "right 10px center" }}
      >
        {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </form>
  );
}
