"use client";
// Məzmun tabları: kliklə dərhal aktiv olur, məlumat gələnə qədər skelet görünür (səhifə tam yenilənmir)
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function ContentTabs({ tabs, current, children }: { tabs: { k: string; l: string }[]; current: string; children: React.ReactNode }) {
  const router = useRouter();
  const [active, setActive] = useState(current);
  const [pending, start] = useTransition();
  useEffect(() => setActive(current), [current]);
  // Digər tabları qabaqcadan hazırla — klik anında gözləmə qısa olsun
  useEffect(() => { tabs.forEach((t) => t.k !== current && router.prefetch(`/admin/content?tab=${t.k}`)); }, [tabs, current, router]);
  const go = (k: string) => {
    if (k === active) return;
    setActive(k);
    start(() => router.push(`/admin/content?tab=${k}`, { scroll: false }));
  };
  return (
    <>
      <div role="tablist" aria-label="Bölmələr" className="flex flex-wrap gap-2 -mt-2 mb-6">
        {tabs.map((t) => (
          <button key={t.k} type="button" role="tab" aria-selected={active === t.k} aria-current={active === t.k} onClick={() => go(t.k)} className="a-chip">{t.l}</button>
        ))}
      </div>
      <div role="tabpanel" aria-busy={pending}>
        {pending ? <TabSkeleton /> : children}
      </div>
    </>
  );
}

function TabSkeleton() {
  return (
    <div className="grid gap-4" aria-live="polite">
      <span className="sr-only">Yüklənir…</span>
      {[0, 1].map((i) => (
        <div key={i} className="a-card p-6 grid gap-4">
          <div className="a-skel h-6 w-48" />
          <div className="grid md:grid-cols-2 gap-4"><div className="a-skel h-11" /><div className="a-skel h-11" /></div>
          <div className="a-skel h-20" />
          <div className="a-skel h-11 w-36 justify-self-end" />
        </div>
      ))}
    </div>
  );
}
