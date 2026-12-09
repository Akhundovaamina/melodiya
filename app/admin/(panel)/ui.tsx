"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/ui";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { ToastProvider, MenuCtx } from "./form";

import { Icon } from "./icons";

const NAV = [
  { href: "/admin", l: "Dashboard", i: Icon.dash },
  { href: "/admin/requests", l: "Müraciətlər", i: Icon.inbox },
  { href: "/admin/concerts", l: "Konsertlər", i: Icon.ticket },
  { href: "/admin/content", l: "Məzmun", i: Icon.layers },
  { href: "/admin/messages", l: "Mesajlar", i: Icon.mail },
];

/* ---------- Sidebar + mobil hamburger ---------- */
export function AdminShell({ email, signOut, children }: { email: string; signOut: () => Promise<void>; children: React.ReactNode }) {
  const p = usePathname();
  const [open, setOpen] = useState(false);
  const [acct, setAcct] = useState(p.startsWith("/admin/password"));
  useEffect(() => setOpen(false), [p]);

  // Çıxışdan sonra "Geri" düyməsi keşdəki paneli göstərməsin: sessiya yoxdursa login-ə
  useEffect(() => {
    const check = async () => {
      const { data } = await supabaseBrowser().auth.getSession();
      if (!data.session) window.location.replace("/admin/login");
    };
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) check(); };
    const onVis = () => { if (document.visibilityState === "visible") check(); };
    window.addEventListener("pageshow", onShow);
    window.addEventListener("popstate", check);
    document.addEventListener("visibilitychange", onVis);
    check();
    return () => { window.removeEventListener("pageshow", onShow); window.removeEventListener("popstate", check); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  const side = (
    <div className="flex flex-col h-full p-4 gap-6">
      <div className="px-2 pt-2 theme-dark">
        <Link href="/admin" aria-label="Melodiya — Dashboard" className="inline-block"><Logo size={30} /></Link>
        <p className="mt-2 font-mono text-[11px] tracking-[.12em] text-[var(--ash)]">ADMİN PANEL</p>
        <a href="/" target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-2 h-9 px-3 -ml-1 rounded-[10px] text-[14px] text-[rgb(var(--rgb-paper)/.78)] border border-[var(--line-dark)] hover:text-[var(--paper)] hover:border-[var(--ash)] transition-colors">{Icon.ext}Sayta bax ↗</a>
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
      <div className="mt-auto border-t border-[var(--line-dark)] pt-3">
        <button type="button" aria-expanded={acct} aria-controls="acct-menu" onClick={() => setAcct(!acct)} className="w-full flex items-center gap-2 h-11 px-3 rounded-[10px] text-left hover:bg-[rgb(var(--rgb-paper)/.04)] transition-colors">
          <span className="grid place-items-center w-7 h-7 shrink-0 rounded-full bg-[var(--graphite-2)] text-[var(--ember-300)] font-mono text-[12px] uppercase">{email.slice(0, 1)}</span>
          <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-[var(--ash)]" title={email}>{email}</span>
          <span className={`text-[var(--ash)] transition-transform ${acct ? "rotate-180" : ""}`}>{Icon.chevron}</span>
        </button>
        <div id="acct-menu" hidden={!acct} className="grid gap-0.5 mt-1">
          <Link href="/admin/password" aria-current={p.startsWith("/admin/password") ? "page" : undefined} className="a-nav-item !h-10 !text-[14px]">{Icon.key}Şifrəni dəyiş</Link>
          <form action={async () => { await supabaseBrowser().auth.signOut(); await signOut(); }}><button className="a-nav-item !h-10 !text-[14px] w-full">{Icon.out}Çıxış</button></form>
        </div>
      </div>
    </div>
  );

  return (
    <ToastProvider>
    <div className="admin lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="a-side hidden lg:block"><div className="sticky top-0 h-screen">{side}</div></aside>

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

      <main id="main" className="min-w-0 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
    </ToastProvider>
  );
}

/* ---------- ⋯ sətir menyusu: kartdan kənarda (portal) açılan popover ---------- */

export function RowMenu({ children, label = "Əməliyyatlar" }: { children: React.ReactNode; label?: string }) {
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; up: boolean }>({ top: 0, left: 0, up: false });
  const close = useCallback(() => setOpen(false), []);

  const place = useCallback(() => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const h = pop.current?.offsetHeight ?? 180, w = 208;
    const up = r.bottom + h + 8 > window.innerHeight && r.top - h - 8 > 0;
    setPos({ top: up ? r.top - h - 6 : r.bottom + 6, left: Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)), up });
  }, []);

  useLayoutEffect(() => { if (open) place(); }, [open, place]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (pop.current?.contains(t) || btn.current?.contains(t)) return;
      if ((t as Element).closest?.("dialog[open]")) return; // silmə pəncərəsi açıqdır
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    const onMove = () => setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    requestAnimationFrame(() => (pop.current?.querySelector(".a-menu-item") as HTMLElement | null)?.focus());
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open]);

  return (
    <MenuCtx.Provider value={{ close }}>
      <button ref={btn} type="button" className="a-icon-btn" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => { setMounted(true); setOpen((o) => !o); }}>{Icon.more}</button>
      {/* Bağlı olanda da DOM-da qalır (gizli) — içindəki silmə pəncərəsi menyu bağlananda itmir */}
      {mounted && createPortal(
        <div ref={pop} role="menu" aria-label={label} className="a-menu-pop" data-open={open} data-up={pos.up}
          style={{ top: pos.top, left: pos.left }}
          onKeyDown={(e) => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            const items = [...(pop.current?.querySelectorAll<HTMLElement>(".a-menu-item") ?? [])];
            const i = items.indexOf(document.activeElement as HTMLElement);
            items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
          }}>
          {children}
        </div>,
        document.body,
      )}
    </MenuCtx.Provider>
  );
}

export function MenuDivider() { return <div role="separator" className="my-1 border-t border-[var(--line-light)]" />; }
