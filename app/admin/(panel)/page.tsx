import Link from "next/link";
import { requireAdmin, getCatalog, STATUS } from "@/lib/admin";
import { PageHead, Progress, Empty, EmptyState, instDot, fmtBaku } from "./kit";

const DAY = 864e5;
const bakuStart = (unit: "day" | "month") => {
  const b = new Date(Date.now() + 4 * 3600e3);
  const d = unit === "day" ? Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate()) : Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 1);
  return new Date(d - 4 * 3600e3).toISOString();
};
const STATUS_BADGE: Record<string, string> = { new: "a-badge a-badge-ember", called: "a-badge a-badge-tint", scheduled: "a-badge a-badge-dark", enrolled: "a-badge a-badge-line" };

export default async function Dashboard() {
  const { sb } = await requireAdmin();
  const cat = await getCatalog(sb);
  const res = await Promise.all([
    sb.from("trial_requests").select("id", { count: "exact", head: true }).gte("created_at", bakuStart("day")),
    sb.from("trial_requests").select("id", { count: "exact", head: true }).gte("created_at", bakuStart("month")),
    sb.from("teacher_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
    sb.from("concerts").select("id,title,seat_limit,starts_at,venue,is_published").gt("starts_at", new Date().toISOString()).order("starts_at").limit(1),
    sb.from("trial_requests").select("id,name,phone,for_whom,child_name,instrument_slug,instrument_name,status,created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  const failed = res.find((r) => r.error);
  if (failed) throw new Error("dashboard: " + failed.error!.message);
  const [{ count: today }, { count: month }, { count: unread }, { data: concerts }, { data: latest }] = res;
  const c = concerts?.[0];
  let taken = 0, waiting = 0;
  if (c) {
    const { data: regs } = await sb.from("concert_registrations").select("seats,waitlist").eq("concert_id", c.id);
    (regs ?? []).forEach((r) => (r.waitlist ? (waiting += r.seats) : (taken += r.seats)));
  }
  const days = c ? Math.max(0, Math.ceil((new Date(c.starts_at).getTime() - Date.now()) / DAY)) : 0;
  const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString("az-AZ", { timeZone: "Asia/Baku", ...o });

  const kpis = [
    { label: "Bugünkü müraciətlər", value: String(today ?? 0), href: "/admin/requests", note: `Bu ay ${month ?? 0} nəfər ilk addımı atdı` },
    { label: "Konsertdə dolan yerlər", value: c ? `${taken}/${c.seat_limit}` : "—", href: "/admin/concerts", note: c ? `${Math.round((taken / Math.max(1, c.seat_limit)) * 100)}% dolub${waiting ? ` · gözləmədə ${waiting}` : ""}` : "Yaxınlaşan konsert yoxdur", bar: c ? [taken, c.seat_limit] as const : null },
    { label: "Oxunmamış mesajlar", value: String(unread ?? 0), href: "/admin/messages", note: "“Müəllimə yaz” formasından" },
  ];

  return (
    <div className="max-w-[1180px]">
      <PageHead label="Dashboard" title="Bu gün Melodiya‑da" action={<Link href="/admin/requests" className="a-btn">Müraciətlərə bax</Link>} />

      <div className="grid md:grid-cols-3 gap-4">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className="a-card p-6 grid gap-3 hover:border-[var(--stone)]">
            <p className="a-label">{k.label}</p>
            <p className="font-display text-[56px] leading-none">{k.value}</p>
            {k.bar && <Progress value={k.bar[0]} max={k.bar[1]} />}
            <p className="text-[14px] text-[var(--slate)]">{k.note}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid lg:grid-cols-[1.6fr_1fr] gap-4">
        <section className="a-card">
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <h2 className="a-h2">Son müraciətlər</h2>
            <Link href="/admin/requests" className="a-btn-2 a-btn-sm">Hamısı</Link>
          </div>
          {latest?.length ? (
            <ul>
              {latest.map((r) => (
                <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.3fr)_1fr_auto] items-center gap-3 px-6 py-3 border-t border-[var(--line-light)]">
                  <span className="flex items-center gap-3 min-w-0"><span className="a-dot" style={instDot(cat.instColor(r.instrument_slug))} /><span className="truncate font-medium">{r.for_whom === "child" && r.child_name ? <>{r.child_name} <span className="text-[13px] font-normal text-[var(--slate)]">· valideyn {r.name}</span></> : r.name}</span></span>
                  <span className="hidden sm:block a-mono text-[var(--slate)]">{cat.instName(r.instrument_slug, r.instrument_name)}</span>
                  <span className="flex items-center gap-3 justify-end">
                    <span className={STATUS_BADGE[r.status]}>{STATUS.find((s) => s.v === r.status)?.l}</span>
                    <span className="hidden sm:inline a-mono text-[13px] text-[var(--slate)]">{fmt(r.created_at, { day: "2-digit", month: "2-digit" })}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : <div className="border-t border-[var(--line-light)]"><EmptyState title="Hələ müraciət yoxdur" text="Saytdakı sınaq dərsi formasından gələn müraciətlər burada görünəcək." /></div>}
        </section>

        <section className="a-card p-6 grid gap-4 content-start">
          <div className="flex items-center justify-between gap-2">
            <h2 className="a-h2">Növbəti konsert</h2>
            {c && <span className="a-badge a-badge-tint">{days === 0 ? "Bu gün" : `${days} gün qaldı`}</span>}
          </div>
          {c ? (
            <>
              <div>
                <p className="font-display text-[30px] leading-tight">{c.title}</p>
                <p className="mt-1 a-mono text-[var(--slate)]">{fmtBaku(c.starts_at)}</p>
                <p className="text-[15px] text-[var(--slate)]">{c.venue}</p>
              </div>
              <div className="grid gap-2">
                <div className="flex items-baseline justify-between"><span className="a-label">Dolan yerlər</span><span className="font-display text-[28px] leading-none">{taken}/{c.seat_limit}</span></div>
                <Progress value={taken} max={c.seat_limit} />
              </div>
              <Link href="/admin/concerts" className="a-btn-2 justify-self-start">Konsertə keç</Link>
            </>
          ) : (
            <div className="grid gap-3">
              <Empty>Yaxınlaşan konsert yoxdur</Empty>
              <Link href="/admin/concerts?new=1" className="a-btn justify-self-start">+ Konsert əlavə et</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
