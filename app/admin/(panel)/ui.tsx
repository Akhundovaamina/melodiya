"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { ToastProvider } from "./form";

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
        <form action={async () => { await supabaseBrowser().auth.signOut(); await signOut(); }}><button className="a-nav-item w-full">{Icon.out}Çıxış</button></form>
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

