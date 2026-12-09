import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

function bakuDayStart() {
  const now = new Date();
  const baku = new Date(now.getTime() + 4 * 3600e3);
  return new Date(Date.UTC(baku.getUTCFullYear(), baku.getUTCMonth(), baku.getUTCDate()) - 4 * 3600e3).toISOString();
}
function bakuMonthStart() {
  const baku = new Date(Date.now() + 4 * 3600e3);
  return new Date(Date.UTC(baku.getUTCFullYear(), baku.getUTCMonth(), 1) - 4 * 3600e3).toISOString();
}

export default async function Dashboard() {
  const { sb } = await requireAdmin();
  const [{ count: today }, { count: month }, { count: unread }, { data: concerts }] = await Promise.all([
    sb.from("trial_requests").select("id", { count: "exact", head: true }).gte("created_at", bakuDayStart()),
    sb.from("trial_requests").select("id", { count: "exact", head: true }).gte("created_at", bakuMonthStart()),
    sb.from("teacher_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
    sb.from("concerts").select("id,title,seat_limit,starts_at").gt("starts_at", new Date().toISOString()).order("starts_at").limit(1),
  ]);
  const c = concerts?.[0];
  let taken = 0, waiting = 0;
  if (c) {
    const { data: regs } = await sb.from("concert_registrations").select("seats,waitlist").eq("concert_id", c.id);
    (regs ?? []).forEach((r) => (r.waitlist ? (waiting += r.seats) : (taken += r.seats)));
  }
  const { data: latest } = await sb.from("trial_requests").select("id,name,instrument_slug,status,created_at").order("created_at", { ascending: false }).limit(5);

  return (
    <div className="grid gap-8 max-w-[1100px]">
      <div>
        <p className="a-label">Dashboard</p>
        <h1 className="mt-1">Salam 👋</h1>
        <p className="mt-2 text-[17px]">Bu ay <b>{month ?? 0}</b> nəfər ilk addımı atdı.</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Link href="/admin/requests?status=new" className="a-card p-6 hover:border-[var(--stone)]">
          <p className="a-label">Bugünkü yeni müraciətlər</p>
          <p className="mt-3 font-display text-[56px] leading-none">{today ?? 0}</p>
        </Link>
        <Link href="/admin/concerts" className="a-card p-6 hover:border-[var(--stone)]">
          <p className="a-label">Konsertdə dolan yerlər</p>
          <p className="mt-3 font-display text-[56px] leading-none">{c ? `${taken}/${c.seat_limit}` : "—"}</p>
          {c && <div className="mt-3 h-[6px] rounded-full bg-[var(--line-light)] overflow-hidden"><div className="h-full bg-[var(--ember-500)]" style={{ width: `${Math.min(100, (taken / Math.max(1, c.seat_limit)) * 100)}%` }} /></div>}
          <p className="mt-2 text-[14px] text-[var(--slate)]">{c ? `${c.title}${waiting ? ` · gözləmədə ${waiting}` : ""}` : "Yaxınlaşan konsert yoxdur"}</p>
        </Link>
        <Link href="/admin/messages" className="a-card p-6 hover:border-[var(--stone)]">
          <p className="a-label">Oxunmamış mesajlar</p>
          <p className="mt-3 font-display text-[56px] leading-none">{unread ?? 0}</p>
        </Link>
      </div>
      <div className="a-card p-6">
        <div className="flex items-center justify-between"><h2>Son müraciətlər</h2><Link href="/admin/requests" className="a-btn-ghost">Hamısı →</Link></div>
        <ul className="mt-4 divide-y divide-[var(--line-light)]">
          {(latest ?? []).map((r) => (
            <li key={r.id} className="py-3 flex items-center gap-3 text-[15px]">
              <span className="a-dot" style={{ background: r.instrument_slug ? `var(--inst-${r.instrument_slug})` : "var(--stone)", boxShadow: "inset 0 0 0 1px rgb(0 0 0 / .08)" }} />
              <span className="flex-1">{r.name}</span>
              <span className="text-[var(--slate)]">{new Date(r.created_at).toLocaleDateString("az-AZ", { timeZone: "Asia/Baku" })}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
