import Link from "next/link";
import { requireAdmin, STATUS, INST_NAMES, FORMAT_NAMES } from "@/lib/admin";
import { setRequestStatus, deleteRequest } from "../../actions";
import { RowMenu, ConfirmButton, StatusSelect } from "../ui";
import { PageHead, Empty, instDot } from "../kit";

type SP = Promise<{ instrument?: string; status?: string }>;
type Row = { id: string; name: string; phone: string; for_whom: string; child_name: string | null; child_age: number | null; instrument_slug: string | null; age_group: string; format: string; lessons_per_week: number; preferred_time: string; status: string; admin_note: string | null; created_at: string };

const fmtDate = (iso: string) => new Date(iso).toLocaleString("az-AZ", { timeZone: "Asia/Baku", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

function chipHref(sp: Record<string, string | undefined>, key: string, value?: string) {
  const q = new URLSearchParams();
  Object.entries({ ...sp, [key]: value }).forEach(([k, v]) => { if (v) q.set(k, v); });
  const s = q.toString();
  return `/admin/requests${s ? `?${s}` : ""}`;
}

function Actions({ r }: { r: Row }) {
  return (
    <RowMenu>
      <form action={setRequestStatus} className="grid gap-2 p-2">
        <input type="hidden" name="id" value={r.id} />
        <label className="a-label" htmlFor={`note-${r.id}`}>Qeyd</label>
        <textarea id={`note-${r.id}`} name="admin_note" defaultValue={r.admin_note ?? ""} className="a-input !min-h-[72px] !text-[14px]" placeholder="Məs.: cümə axşamı 18:00 təyin olundu" />
        <button className="a-btn a-btn-sm justify-self-end">Yadda saxla</button>
      </form>
      <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="a-menu-item">Zəng et</a>
      <div className="border-t border-[var(--line-light)] mt-1 pt-1">
        <ConfirmButton asMenuItem action={deleteRequest} id={r.id} label="Sil" confirm="Bu müraciət silinsin? Geri qaytarmaq olmur." />
      </div>
    </RowMenu>
  );
}

export default async function Requests({ searchParams }: { searchParams: SP }) {
  const { sb } = await requireAdmin();
  const sp = await searchParams;
  let q = sb.from("trial_requests").select("*").order("created_at", { ascending: false }).limit(500);
  if (sp.instrument) q = q.eq("instrument_slug", sp.instrument);
  if (sp.status) q = q.eq("status", sp.status);
  const { data, error } = await q;
  const rows = (data ?? []) as Row[];
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();

  const who = (r: Row) => (
    <>
      <span className="font-medium">{r.name}</span>
      {r.for_whom === "child" && <span className="block text-[13px] text-[var(--slate)]">Uşaq: {r.child_name}, {r.child_age} yaş</span>}
      {r.admin_note && <span className="block text-[13px] text-[var(--slate)] italic">“{r.admin_note}”</span>}
    </>
  );
  const inst = (r: Row) => <span className="inline-flex items-center gap-2 whitespace-nowrap"><span className="a-dot" style={instDot(r.instrument_slug)} />{r.instrument_slug ? INST_NAMES[r.instrument_slug] : "Bilmir"}</span>;

  return (
    <div className="max-w-[1280px]">
      <PageHead label="Sınaq dərsi" title="Müraciətlər" sub={`${rows.length} müraciət`} action={<a href={`/admin/export${qs ? `?${qs}` : ""}`} className="a-btn">CSV yüklə</a>} />

      <div className="grid gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="a-label w-16">Alət</span>
          <Link href={chipHref(sp, "instrument")} className="a-chip" aria-current={!sp.instrument}>Hamısı</Link>
          {Object.entries(INST_NAMES).map(([k, v]) => (
            <Link key={k} href={chipHref(sp, "instrument", k)} className="a-chip" aria-current={sp.instrument === k}><span className="a-dot" style={instDot(k)} />{v}</Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="a-label w-16">Status</span>
          <Link href={chipHref(sp, "status")} className="a-chip" aria-current={!sp.status}>Hamısı</Link>
          {STATUS.map((s) => <Link key={s.v} href={chipHref(sp, "status", s.v)} className="a-chip" aria-current={sp.status === s.v}>{s.l}</Link>)}
        </div>
      </div>

      {error && <p className="mb-4 text-[var(--ember-700)]">Xəta: {error.message}</p>}

      {/* Desktop: cədvəl */}
      <div className="a-card hidden lg:block">
        <table className="a-table">
          <thead><tr><th>Ad</th><th>Telefon</th><th>Alət</th><th>Yaş qrupu</th><th>Format</th><th>Status</th><th>Tarix</th><th className="w-12"><span className="sr-only">Əməliyyatlar</span></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{who(r)}</td>
                <td className="a-mono whitespace-nowrap"><a href={`tel:${r.phone.replace(/\s/g, "")}`} className="hover:text-[var(--ember-700)]">{r.phone}</a></td>
                <td>{inst(r)}</td>
                <td className="a-mono">{r.age_group.replace("-", "–")}</td>
                <td className="whitespace-nowrap">{FORMAT_NAMES[r.format]} <span className="a-mono text-[13px] text-[var(--slate)]">· {r.lessons_per_week}×</span><span className="block text-[13px] text-[var(--slate)]">{r.preferred_time}</span></td>
                <td><StatusSelect action={setRequestStatus} id={r.id} value={r.status} options={[...STATUS]} /></td>
                <td className="a-mono text-[13px] text-[var(--slate)] whitespace-nowrap">{fmtDate(r.created_at)}</td>
                <td className="text-right"><Actions r={r} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <div className="px-4"><Empty>Bu filtrə uyğun müraciət yoxdur</Empty></div>}
      </div>

      {/* Mobil / planşet: kart siyahısı */}
      <ul className="lg:hidden grid gap-3">
        {rows.map((r) => (
          <li key={r.id} className="a-card p-4 grid gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">{who(r)}</div>
              <Actions r={r} />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px]">
              {inst(r)}
              <span className="a-mono">{r.age_group.replace("-", "–")}</span>
              <span>{FORMAT_NAMES[r.format]} · {r.lessons_per_week}×</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="a-mono">{r.phone}</a>
              <StatusSelect action={setRequestStatus} id={r.id} value={r.status} options={[...STATUS]} />
            </div>
            <p className="a-mono text-[12px] text-[var(--slate)]">{fmtDate(r.created_at)} · {r.preferred_time}</p>
          </li>
        ))}
        {!rows.length && <Empty>Bu filtrə uyğun müraciət yoxdur</Empty>}
      </ul>
    </div>
  );
}
