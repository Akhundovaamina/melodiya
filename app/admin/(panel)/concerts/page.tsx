import Link from "next/link";
import { requireAdmin, INST_NAMES } from "@/lib/admin";
import { saveConcert, deleteConcert, setConcertLimit, toggleConcertPublished, moveRegistration, deleteRegistration } from "../../actions";
import { RowMenu, MenuAction, ConfirmButton } from "../ui";
import { PageHead, Empty, Progress, FormActions } from "../kit";

type Track = { performer: string; age: number | null; instrument_slug: string; months_studying: number | null; is_teacher?: boolean };
type Reg = { id: string; concert_id: string; name: string; phone: string; seats: number; waitlist: boolean; ticket_no: string };
type ConcertRow = { id: string; title: string; starts_at: string; venue: string; seat_limit: number; caption: string; video_url: string | null; is_published: boolean; program: Track[] };
type SP = Promise<{ edit?: string; new?: string }>;

const bakuParts = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + 4 * 3600e3);
  return { date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) };
};
const fmt = (iso: string) => new Date(iso).toLocaleString("az-AZ", { timeZone: "Asia/Baku", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function Concerts({ searchParams }: { searchParams: SP }) {
  const { sb } = await requireAdmin();
  const sp = await searchParams;
  const { data: cData } = await sb.from("concerts").select("*").order("starts_at", { ascending: false });
  const { data: rData } = await sb.from("concert_registrations").select("*").order("created_at");
  const concerts = (cData ?? []) as ConcertRow[];
  const regs = (rData ?? []) as Reg[];
  const editing = sp.edit ? concerts.find((c) => c.id === sp.edit) ?? null : null;
  const showForm = !!editing || sp.new === "1";
  const now = Date.now();

  return (
    <div className="max-w-[1180px]">
      <PageHead label="Açıq konsert günü" title="Konsertlər" action={!showForm && <Link href="/admin/concerts?new=1" className="a-btn">+ Konsert əlavə et</Link>} />

      {showForm && <ConcertForm c={editing} />}

      <div className="grid gap-6">
        {concerts.map((c) => {
          const list = regs.filter((r) => r.concert_id === c.id);
          const guests = list.filter((r) => !r.waitlist), wait = list.filter((r) => r.waitlist);
          const taken = guests.reduce((s, r) => s + r.seats, 0);
          const upcoming = new Date(c.starts_at).getTime() > now;
          const pct = Math.min(100, Math.round((taken / Math.max(1, c.seat_limit)) * 100));
          return (
            <section key={c.id} className="a-card">
              <div className="flex items-start justify-between gap-4 p-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="a-h2 mr-2">{c.title}</h2>
                    {upcoming ? <span className="a-badge a-badge-tint">Yaxınlaşan</span> : <span className="a-badge a-badge-line">Keçmiş</span>}
                    {c.is_published ? <span className="a-badge a-badge-dark">Saytda görünür</span> : <span className="a-badge a-badge-line">Gizli</span>}
                  </div>
                  <p className="mt-2 a-mono text-[var(--slate)]">{fmt(c.starts_at)}</p>
                  <p className="text-[15px] text-[var(--slate)]">{c.venue}</p>
                </div>
                <RowMenu label="Konsert əməliyyatları">
                  <Link href={`/admin/concerts?edit=${c.id}`} className="a-menu-item">Redaktə et</Link>
                  <MenuAction action={toggleConcertPublished} fields={{ id: c.id, to: c.is_published ? "0" : "1" }}>{c.is_published ? "Saytda gizlət" : "Saytda göstər"}</MenuAction>
                  <div className="border-t border-[var(--line-light)] mt-1 pt-1">
                    <ConfirmButton asMenuItem action={deleteConcert} id={c.id} label="Konserti sil" confirm="Konsert və bütün qeydiyyatları silinsin? Geri qaytarmaq olmur." />
                  </div>
                </RowMenu>
              </div>

              {upcoming && (
                <>
                  <div className="grid md:grid-cols-[minmax(0,1fr)_auto] gap-6 items-end px-6 pb-6">
                    <div className="grid gap-3">
                      <p className="a-label">Dolan yerlər</p>
                      <p className="flex items-baseline gap-3"><span className="font-display text-[56px] leading-none">{taken}/{c.seat_limit}</span><span className="a-mono text-[var(--slate)]">{pct}%</span></p>
                      <div className="max-w-[460px]"><Progress value={taken} max={c.seat_limit} /></div>
                      {taken >= c.seat_limit && <p className="text-[14px] text-[var(--ember-700)]">Yer qalmayıb — saytda “Yer qalmadı, gözləmə siyahısına yazıl” göstərilir.</p>}
                    </div>
                    <form action={setConcertLimit} className="grid gap-2">
                      <input type="hidden" name="id" value={c.id} />
                      <label className="a-label" htmlFor={`lim-${c.id}`}>Yer limiti</label>
                      <div className="flex gap-2">
                        <input id={`lim-${c.id}`} name="seat_limit" type="number" min={0} defaultValue={c.seat_limit} className="a-input !w-[120px] a-mono" />
                        <button className="a-btn">Yenilə</button>
                      </div>
                    </form>
                  </div>

                  <div className="border-t border-[var(--line-light)] px-6 pt-5 pb-2">
                    <h3 className="a-label">Qonaq siyahısı · {guests.length} qeydiyyat · {taken} nəfər</h3>
                    {guests.length ? <RegTable rows={guests} moveTo="wait" moveLabel="Gözləməyə köçür" /> : <Empty>Hələ qeydiyyat yoxdur</Empty>}
                  </div>
                  <div className="border-t border-[var(--line-light)] px-6 pt-5 pb-2">
                    <h3 className="a-label">Gözləmə siyahısı · {wait.length}</h3>
                    {wait.length ? <RegTable rows={wait} moveTo="guest" moveLabel="Qonaq et" /> : <Empty>Gözləmə siyahısı boşdur</Empty>}
                  </div>
                </>
              )}
              {!upcoming && c.caption && <p className="px-6 pb-6 text-[15px] text-[var(--slate)]">{c.caption}</p>}
            </section>
          );
        })}
        {!concerts.length && <div className="a-card p-6"><Empty>Hələ konsert yoxdur</Empty></div>}
      </div>
    </div>
  );
}

function RegTable({ rows, moveTo, moveLabel }: { rows: Reg[]; moveTo: string; moveLabel: string }) {
  const menu = (r: Reg) => (
    <RowMenu>
      <MenuAction action={moveRegistration} fields={{ id: r.id, to: moveTo }}>{moveLabel}</MenuAction>
      <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="a-menu-item">Zəng et</a>
      <div className="border-t border-[var(--line-light)] mt-1 pt-1">
        <ConfirmButton asMenuItem action={deleteRegistration} id={r.id} label="Sil" confirm="Qeydiyyat silinsin?" />
      </div>
    </RowMenu>
  );
  return (
    <>
      <table className="a-table hidden lg:table -mx-4 w-[calc(100%+2rem)]">
        <thead><tr><th>Ad</th><th>Telefon</th><th>Nəfər</th><th>Bilet kodu</th><th className="w-12"><span className="sr-only">Əməliyyatlar</span></th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="font-medium">{r.name}</td>
              <td className="a-mono whitespace-nowrap">{r.phone}</td>
              <td className="a-mono">{r.seats}</td>
              <td className="a-mono text-[var(--ember-700)] whitespace-nowrap">{r.ticket_no}</td>
              <td className="text-right">{menu(r)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="lg:hidden grid">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 py-3 border-b border-[var(--line-light)] last:border-0">
            <div className="min-w-0">
              <p className="font-medium truncate">{r.name} <span className="a-mono text-[var(--slate)]">· {r.seats} nəfər</span></p>
              <p className="a-mono text-[13px]"><span>{r.phone}</span> · <span className="text-[var(--ember-700)]">{r.ticket_no}</span></p>
            </div>
            {menu(r)}
          </li>
        ))}
      </ul>
    </>
  );
}

function ConcertForm({ c }: { c: ConcertRow | null }) {
  const p = c ? bakuParts(c.starts_at) : { date: "", time: "18:00" };
  const program: Track[] = [...(c?.program ?? []), ...Array.from({ length: 3 }, () => ({ performer: "", age: null, instrument_slug: "piano", months_studying: null }))];
  return (
    <form action={saveConcert} className="a-card p-6 grid gap-5 mb-6">
      <h2 className="a-h2">{c ? "Konserti redaktə et" : "Yeni konsert"}</h2>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid md:grid-cols-[2fr_1fr_1fr_1fr] gap-4">
        <label className="a-field"><span className="a-label">Ad</span><input name="title" required defaultValue={c?.title} className="a-input" /></label>
        <label className="a-field"><span className="a-label">Tarix</span><input name="date" type="date" required defaultValue={p.date} className="a-input" /></label>
        <label className="a-field"><span className="a-label">Saat (Bakı)</span><input name="time" type="time" defaultValue={p.time} className="a-input" /></label>
        <label className="a-field"><span className="a-label">Yer limiti</span><input name="seat_limit" type="number" min={0} defaultValue={c?.seat_limit ?? 40} className="a-input a-mono" /></label>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <label className="a-field"><span className="a-label">Məkan</span><input name="venue" defaultValue={c?.venue} className="a-input" /></label>
        <label className="a-field"><span className="a-label">Qısa təsvir (keçmiş konsert üçün)</span><input name="caption" defaultValue={c?.caption} className="a-input" /></label>
      </div>
      <label className="a-field"><span className="a-label">Video linki (istəyə bağlı, mp4)</span><input name="video_url" defaultValue={c?.video_url ?? ""} className="a-input" placeholder="/concert/loop.mp4 və ya https://…" /></label>
      <fieldset className="grid gap-2">
        <legend className="a-label mb-2">Proqram — boş sətirlər nəzərə alınmır</legend>
        {program.map((t, i) => (
          <div key={i} className="grid grid-cols-2 md:grid-cols-[2fr_96px_1fr_110px_120px] gap-2 items-center">
            <input name="p_performer" defaultValue={t.performer} placeholder={`Trek ${String(i + 1).padStart(2, "0")} · ifaçı`} aria-label={`Trek ${i + 1} ifaçı`} className="a-input col-span-2 md:col-span-1" />
            <input name="p_age" type="number" defaultValue={t.age ?? ""} placeholder="Yaş" aria-label="Yaş" className="a-input" />
            <select name="p_instrument" defaultValue={t.instrument_slug} aria-label="Alət" className="a-input">{Object.entries(INST_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <input name="p_months" type="number" defaultValue={t.months_studying ?? ""} placeholder="Neçə ay" aria-label="Neçə aydır oxuyur" className="a-input" />
            <select name="p_teacher" defaultValue={t.is_teacher ? "1" : "0"} aria-label="Rol" className="a-input"><option value="0">Tələbə</option><option value="1">Müəllim</option></select>
          </div>
        ))}
      </fieldset>
      <label className="inline-flex items-center gap-3"><input type="checkbox" name="is_published" defaultChecked={c?.is_published ?? true} className="a-check" /> Saytda göstər</label>
      <FormActions cancelHref="/admin/concerts" />
    </form>
  );
}
