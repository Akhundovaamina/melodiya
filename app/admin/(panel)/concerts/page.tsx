import Link from "next/link";
import { requireAdmin, INST_NAMES } from "@/lib/admin";
import { saveConcert, deleteConcert, setConcertLimit, toggleConcertPublished, moveRegistration, deleteRegistration } from "../../actions";
import { ConfirmButton } from "../ui";

type Track = { performer: string; age: number | null; instrument_slug: string; months_studying: number | null; is_teacher?: boolean };
type SP = Promise<{ edit?: string; new?: string }>;

const bakuParts = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + 4 * 3600e3);
  return { date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) };
};
const fmt = (iso: string) => new Date(iso).toLocaleString("az-AZ", { timeZone: "Asia/Baku", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function Concerts({ searchParams }: { searchParams: SP }) {
  const { sb } = await requireAdmin();
  const sp = await searchParams;
  const { data: concerts } = await sb.from("concerts").select("*").order("starts_at", { ascending: false });
  const { data: regs } = await sb.from("concert_registrations").select("*").order("created_at");
  const editing = sp.edit ? concerts?.find((c) => c.id === sp.edit) : null;
  const showForm = !!editing || sp.new === "1";
  const now = Date.now();

  return (
    <div className="grid gap-6 max-w-[1200px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="a-label">Açıq konsert günü</p><h1 className="mt-1">Konsertlər</h1></div>
        {!showForm && <Link href="/admin/concerts?new=1" className="a-btn">+ Konsert əlavə et</Link>}
      </div>

      {showForm && <ConcertForm c={editing ?? null} />}

      {(concerts ?? []).map((c) => {
        const list = (regs ?? []).filter((r) => r.concert_id === c.id);
        const guests = list.filter((r) => !r.waitlist), wait = list.filter((r) => r.waitlist);
        const taken = guests.reduce((s, r) => s + r.seats, 0);
        const upcoming = new Date(c.starts_at).getTime() > now;
        return (
          <section key={c.id} className="a-card p-5 md:p-6 grid gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2>{c.title}</h2>
                  <span className="a-pill">{upcoming ? "Yaxınlaşan" : "Keçmiş"}</span>
                  <span className="a-pill" style={{ borderColor: c.is_published ? "var(--ember-500)" : undefined }}>{c.is_published ? "Saytda görünür" : "Gizli"}</span>
                </div>
                <p className="mt-1 text-[var(--slate)]">{fmt(c.starts_at)} · {c.venue}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/admin/concerts?edit=${c.id}`} className="a-btn-ghost">Redaktə et</Link>
                <form action={toggleConcertPublished}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="to" value={c.is_published ? "0" : "1"} /><button className="a-btn-ghost">{c.is_published ? "Gizlət" : "Saytda göstər"}</button></form>
                <ConfirmButton action={deleteConcert} id={c.id} label="Sil" confirm="Konsert və bütün qeydiyyatları silinsin? Geri qaytarmaq olmur." />
              </div>
            </div>

            {upcoming && (
              <div className="grid md:grid-cols-[1fr_auto] gap-4 items-end">
                <div>
                  <p className="a-label">Dolan yerlər</p>
                  <p className="mt-1 font-display text-[40px] leading-none">{taken}/{c.seat_limit}</p>
                  <div className="mt-2 h-[6px] rounded-full bg-[var(--line-light)] overflow-hidden max-w-[420px]"><div className="h-full bg-[var(--ember-500)]" style={{ width: `${Math.min(100, (taken / Math.max(1, c.seat_limit)) * 100)}%` }} /></div>
                  {taken >= c.seat_limit && <p className="mt-2 text-[14px] text-[var(--ember-900)]">Yer qalmayıb — saytda “Gözləmə siyahısına yazıl” göstərilir.</p>}
                </div>
                <form action={setConcertLimit} className="flex items-end gap-2">
                  <input type="hidden" name="id" value={c.id} />
                  <label className="grid gap-1"><span className="a-label">Yer limiti</span><input name="seat_limit" type="number" min={0} defaultValue={c.seat_limit} className="a-input w-[120px]" /></label>
                  <button className="a-btn">Yenilə</button>
                </form>
              </div>
            )}

            {upcoming && (
              <div className="grid lg:grid-cols-2 gap-5">
                <RegList title={`Qonaq siyahısı (${guests.length})`} rows={guests} to="wait" toLabel="Gözləməyə köçür" />
                <RegList title={`Gözləmə siyahısı (${wait.length})`} rows={wait} to="guest" toLabel="Qonaq et" />
              </div>
            )}
            {!upcoming && c.caption && <p className="text-[15px]">{c.caption}</p>}
          </section>
        );
      })}
    </div>
  );
}

function RegList({ title, rows, to, toLabel }: { title: string; rows: { id: string; name: string; phone: string; seats: number; ticket_no: string }[]; to: string; toLabel: string }) {
  return (
    <div>
      <p className="a-label mb-2">{title}</p>
      <div className="border border-[var(--line-light)] rounded-[14px] overflow-hidden max-h-[340px] overflow-y-auto">
        <table className="a-table">
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.name}</b><div className="text-[13px] text-[var(--slate)] font-mono">{r.ticket_no}</div></td>
                <td className="whitespace-nowrap">{r.phone}</td>
                <td className="whitespace-nowrap">{r.seats} nəfər</td>
                <td className="text-right">
                  <div className="inline-flex gap-1.5 flex-wrap justify-end">
                    <form action={moveRegistration}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="to" value={to} /><button className="a-btn-ghost !min-h-8 !text-[13px]">{toLabel}</button></form>
                    <ConfirmButton action={deleteRegistration} id={r.id} label="Sil" confirm="Qeydiyyat silinsin?" />
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td className="text-[var(--slate)] text-center py-6">Boşdur</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ConcertForm({ c }: { c: { id: string; title: string; starts_at: string; venue: string; seat_limit: number; caption: string; video_url: string | null; is_published: boolean; program: Track[] } | null }) {
  const p = c ? bakuParts(c.starts_at) : { date: "", time: "18:00" };
  const program: Track[] = [...(c?.program ?? []), ...Array.from({ length: 3 }, () => ({ performer: "", age: null, instrument_slug: "piano", months_studying: null }))];
  return (
    <form action={saveConcert} className="a-card p-5 md:p-6 grid gap-4 border-[var(--ember-500)]">
      <h2>{c ? "Konserti redaktə et" : "Yeni konsert"}</h2>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid md:grid-cols-[2fr_1fr_1fr_1fr] gap-3">
        <label className="grid gap-1"><span className="a-label">Ad</span><input name="title" required defaultValue={c?.title} className="a-input" /></label>
        <label className="grid gap-1"><span className="a-label">Tarix</span><input name="date" type="date" required defaultValue={p.date} className="a-input" /></label>
        <label className="grid gap-1"><span className="a-label">Saat (Bakı)</span><input name="time" type="time" defaultValue={p.time} className="a-input" /></label>
        <label className="grid gap-1"><span className="a-label">Yer limiti</span><input name="seat_limit" type="number" min={0} defaultValue={c?.seat_limit ?? 40} className="a-input" /></label>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <label className="grid gap-1"><span className="a-label">Məkan</span><input name="venue" defaultValue={c?.venue} className="a-input" /></label>
        <label className="grid gap-1"><span className="a-label">Qısa təsvir (keçmiş konsert üçün)</span><input name="caption" defaultValue={c?.caption} className="a-input" /></label>
      </div>
      <label className="grid gap-1"><span className="a-label">Video linki (istəyə bağlı, mp4)</span><input name="video_url" defaultValue={c?.video_url ?? ""} className="a-input" placeholder="https://…/konsert.mp4" /></label>
      <div>
        <p className="a-label mb-2">Proqram (ifaçılar) — boş sətirlər nəzərə alınmır</p>
        <div className="grid gap-2">
          {program.map((t, i) => (
            <div key={i} className="grid grid-cols-2 md:grid-cols-[2fr_90px_1fr_110px_110px] gap-2 items-center">
              <input name="p_performer" defaultValue={t.performer} placeholder={`Trek ${String(i + 1).padStart(2, "0")} · ifaçı`} className="a-input col-span-2 md:col-span-1" />
              <input name="p_age" type="number" defaultValue={t.age ?? ""} placeholder="Yaş" className="a-input" />
              <select name="p_instrument" defaultValue={t.instrument_slug} className="a-input">{Object.entries(INST_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <input name="p_months" type="number" defaultValue={t.months_studying ?? ""} placeholder="Neçə ay" className="a-input" />
              <select name="p_teacher" defaultValue={t.is_teacher ? "1" : "0"} className="a-input"><option value="0">Tələbə</option><option value="1">Müəllim</option></select>
            </div>
          ))}
        </div>
      </div>
      <label className="inline-flex items-center gap-2"><input type="checkbox" name="is_published" defaultChecked={c?.is_published ?? true} className="w-5 h-5 accent-[var(--ember-500)]" /> Saytda göstər</label>
      <div className="flex gap-2"><button className="a-btn">Yadda saxla</button><Link href="/admin/concerts" className="a-btn-ghost">Ləğv</Link></div>
    </form>
  );
}
