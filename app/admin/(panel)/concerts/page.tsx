import Link from "next/link";
import { requireAdmin, getCatalog, type InstRow } from "@/lib/admin";
import { saveConcert, deleteConcert, setConcertLimit, toggleConcertPublished, moveRegistration, deleteRegistration } from "../../actions";
import { RowMenu, MenuDivider } from "../ui";
import { Icon } from "../icons";
import { AForm, Field, FieldError, FormActions, Submit, ActionButton, ConfirmDelete } from "../form";
import { PageHead, Empty, EmptyState, Progress, fmtBaku } from "../kit";

type Track = { performer: string; age: number | null; instrument_slug: string; months_studying: number | null; is_teacher?: boolean };
type Reg = { id: string; concert_id: string; name: string; phone: string; seats: number; waitlist: boolean; ticket_no: string };
type ConcertRow = { id: string; title: string; starts_at: string; venue: string; seat_limit: number; caption: string; video_url: string | null; is_published: boolean; program: Track[] };

const bakuParts = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + 4 * 3600e3);
  return { date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) };
};
const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;

export default async function Concerts({ searchParams }: { searchParams: Promise<{ edit?: string; new?: string }> }) {
  const { sb } = await requireAdmin();
  const cat = await getCatalog(sb);
  const sp = await searchParams;
  const [{ data: cData, error: e1 }, { data: rData, error: e2 }] = await Promise.all([
    sb.from("concerts").select("*").order("starts_at", { ascending: false }),
    sb.from("concert_registrations").select("*").order("created_at"),
  ]);
  if (e1 || e2) throw new Error("concerts: " + (e1 ?? e2)!.message);
  const concerts = (cData ?? []) as ConcertRow[];
  const regs = (rData ?? []) as Reg[];
  const editing = sp.edit ? concerts.find((c) => c.id === sp.edit) ?? null : null;
  const showForm = !!editing || sp.new === "1";
  const now = Date.now();

  return (
    <div className="max-w-[1180px]">
      <PageHead label="Açıq konsert günü" title="Konsertlər" action={!showForm && <Link href="/admin/concerts?new=1" className="a-btn">+ Konsert əlavə et</Link>} />

      {showForm && <ConcertForm key={editing?.id ?? "new"} c={editing} instruments={cat.instruments} />}

      <div className="grid gap-6">
        {concerts.map((c) => {
          const list = regs.filter((r) => r.concert_id === c.id);
          const guests = list.filter((r) => !r.waitlist), wait = list.filter((r) => r.waitlist);
          const taken = guests.reduce((s, r) => s + r.seats, 0);
          const waitSeats = wait.reduce((s, r) => s + r.seats, 0);
          const upcoming = new Date(c.starts_at).getTime() > now;
          const pct = Math.min(100, Math.round((taken / Math.max(1, c.seat_limit)) * 100));
          const left = Math.max(0, c.seat_limit - taken);
          return (
            <section key={c.id} className="a-card" aria-labelledby={`c-${c.id}`}>
              <div className="flex items-start justify-between gap-4 p-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 id={`c-${c.id}`} className="a-h2 mr-2">{c.title}</h2>
                    {upcoming ? <span className="a-badge a-badge-tint">Yaxınlaşan</span> : <span className="a-badge a-badge-line">Keçmiş</span>}
                    {c.is_published ? <span className="a-badge a-badge-dark">Saytda görünür</span> : <span className="a-badge a-badge-line">Gizli</span>}
                  </div>
                  <p className="mt-2 a-mono text-[var(--slate)]">{fmtBaku(c.starts_at, { year: true })}</p>
                  {c.venue && <p className="text-[15px] text-[var(--slate)]">{c.venue}</p>}
                  <p className="mt-1 text-[14px] text-[var(--slate)]">Proqram: {c.program?.length ?? 0} trek</p>
                </div>
                <RowMenu label="Konsert əməliyyatları">
                  <Link href={`/admin/concerts?edit=${c.id}`} role="menuitem" className="a-menu-item">{Icon.edit}Redaktə et · proqram</Link>
                  <ActionButton action={toggleConcertPublished} icon={c.is_published ? Icon.eyeOff : Icon.eye} fields={{ id: c.id, to: c.is_published ? "0" : "1" }}>{c.is_published ? "Saytda gizlət" : "Saytda göstər"}</ActionButton>
                  <MenuDivider />
        <ConfirmDelete asMenuItem icon={Icon.trash} action={deleteConcert} id={c.id} label="Konserti sil" title="Konsert silinsin?" text={`“${c.title}” və ona aid ${list.length} qeydiyyat silinəcək. Bu əməliyyatı geri qaytarmaq olmur.`} />
                </RowMenu>
              </div>

              {upcoming && (
                <>
                  <div className="grid md:grid-cols-[minmax(0,1fr)_auto] gap-6 items-end px-6 pb-6">
                    <div className="grid gap-3">
                      <p className="a-label">Dolan yerlər</p>
                      <p className="flex items-baseline gap-3 flex-wrap"><span className="font-display text-[56px] leading-none">{taken}/{c.seat_limit}</span><span className="a-mono text-[var(--slate)]">{pct}% · saytda {left} yer qalır</span></p>
                      <div className="max-w-[460px]"><Progress value={taken} max={c.seat_limit} /></div>
                      {left === 0 && <p className="text-[14px] text-[var(--ember-700)]">Yer qalmayıb — saytda “Gözləmə siyahısına yazıl” düyməsi göstərilir.</p>}
                    </div>
                    <AForm action={setConcertLimit} className="grid gap-2">
                      <input type="hidden" name="id" value={c.id} />
                      <label className="a-label" htmlFor={`lim-${c.id}`}>Yer limiti</label>
                      <div className="flex gap-2">
                        <input id={`lim-${c.id}`} name="seat_limit" type="number" inputMode="numeric" min={Math.max(1, taken)} defaultValue={c.seat_limit} className="a-input !w-[120px] a-mono" />
                        <Submit pendingText="…">Yenilə</Submit>
                      </div>
                      <FieldError name="seat_limit" />
                    </AForm>
                  </div>

                  <div className="border-t border-[var(--line-light)] px-6 pt-5 pb-2">
                    <h3 className="a-label">Qonaq siyahısı · {guests.length} qeydiyyat · {taken} nəfər</h3>
                    {guests.length ? <RegTable rows={guests} moveTo="wait" moveLabel="Gözləməyə köçür" /> : <Empty>Hələ qeydiyyat yoxdur</Empty>}
                  </div>
                  <div className="border-t border-[var(--line-light)] px-6 pt-5 pb-2">
                    <h3 className="a-label">Gözləmə siyahısı · {wait.length} qeydiyyat · {waitSeats} nəfər</h3>
                    {wait.length ? <RegTable rows={wait} moveTo="guest" moveLabel="Qonaq siyahısına qaytar" /> : <Empty>Gözləmə siyahısı boşdur</Empty>}
                  </div>
                </>
              )}
              {!upcoming && (
                <p className="px-6 pb-6 text-[15px] text-[var(--slate)]">{c.caption || "Keçmiş konsert · saytda “Keçmiş konsertlər” bölməsində göstərilir."} <span className="a-mono">· {taken} qonaq gəlib</span></p>
              )}
            </section>
          );
        })}
        {!concerts.length && !showForm && (
          <div className="a-card"><EmptyState title="Hələ konsert yoxdur" text="İlk açıq konsert gününü əlavə et — saytda qeydiyyat forması avtomatik açılacaq." action={<Link href="/admin/concerts?new=1" className="a-btn">+ Konsert əlavə et</Link>} /></div>
        )}
      </div>
    </div>
  );
}

function RegTable({ rows, moveTo, moveLabel }: { rows: Reg[]; moveTo: string; moveLabel: string }) {
  const menu = (r: Reg) => (
    <RowMenu>
      <ActionButton action={moveRegistration} icon={Icon.move} fields={{ id: r.id, to: moveTo }}>{moveLabel}</ActionButton>
      <a href={tel(r.phone)} role="menuitem" className="a-menu-item">{Icon.phone}Zəng et</a>
      <MenuDivider />
        <ConfirmDelete asMenuItem icon={Icon.trash} action={deleteRegistration} id={r.id} title="Qeydiyyat silinsin?" text={`${r.name} · ${r.ticket_no}. Bu əməliyyatı geri qaytarmaq olmur.`} />
    </RowMenu>
  );
  return (
    <>
      <table className="a-table hidden lg:table -mx-4 w-[calc(100%+2rem)] table-fixed">
        <colgroup><col className="w-[34%]" /><col className="w-[24%]" /><col className="w-[12%]" /><col /><col className="w-12" /></colgroup>
        <thead><tr><th>Ad</th><th>Telefon</th><th>Nəfər</th><th>Bilet kodu</th><th className="w-12"><span className="sr-only">Əməliyyatlar</span></th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="font-medium">{r.name}</td>
              <td className="a-mono whitespace-nowrap"><a href={tel(r.phone)} className="hover:text-[var(--ember-700)]">{r.phone}</a></td>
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
              <p className="a-mono text-[13px]"><a href={tel(r.phone)}>{r.phone}</a> · <span className="text-[var(--ember-700)]">{r.ticket_no}</span></p>
            </div>
            {menu(r)}
          </li>
        ))}
      </ul>
    </>
  );
}

function ConcertForm({ c, instruments }: { c: ConcertRow | null; instruments: InstRow[] }) {
  const p = c ? bakuParts(c.starts_at) : { date: "", time: "18:00" };
  const today = bakuParts(new Date().toISOString()).date;
  const program: Track[] = [...(c?.program ?? []), ...Array.from({ length: 3 }, () => ({ performer: "", age: null, instrument_slug: instruments[0]?.slug ?? "piano", months_studying: null }))];
  return (
    <AForm action={saveConcert} redirectTo="/admin/concerts" success={c ? "Konsert yeniləndi" : "Konsert əlavə olundu"} className="a-card p-6 grid gap-5 mb-6">
      <h2 className="a-h2">{c ? "Konserti redaktə et" : "Yeni konsert"}</h2>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid md:grid-cols-[2fr_1fr_1fr_1fr] gap-4">
        <Field name="title" label="Ad"><input name="title" defaultValue={c?.title} className="a-input" maxLength={120} /></Field>
        <Field name="date" label="Tarix"><input name="date" type="date" min={c ? undefined : today} defaultValue={p.date} className="a-input a-mono" /></Field>
        <Field name="time" label="Saat (Bakı)"><input name="time" type="time" defaultValue={p.time} className="a-input a-mono" /></Field>
        <Field name="seat_limit" label="Yer limiti"><input name="seat_limit" type="number" inputMode="numeric" min={1} defaultValue={c?.seat_limit ?? 40} className="a-input a-mono" /></Field>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Field name="venue" label="Məkan"><input name="venue" defaultValue={c?.venue} className="a-input" maxLength={160} /></Field>
        <Field name="caption" label="Qısa təsvir (keçmiş konsert üçün)"><input name="caption" defaultValue={c?.caption} className="a-input" maxLength={200} /></Field>
      </div>
      <Field name="video_url" label="Video linki (istəyə bağlı, mp4)" hint="Boş qalsa, saytda standart konsert videosu göstərilir."><input name="video_url" defaultValue={c?.video_url ?? ""} className="a-input" placeholder="/concert/loop.mp4 və ya https://…" /></Field>
      <fieldset className="grid gap-2">
        <legend className="a-label mb-2">Proqram — trek siyahısı</legend>
        <p className="text-[13px] text-[var(--slate)] -mt-1 mb-1">Treki silmək üçün ifaçının adını boşalt. Yeni trek üçün boş sətirləri doldur — yadda saxlayandan sonra yeni boş sətirlər çıxacaq.</p>
        <div className="hidden md:grid grid-cols-[32px_2fr_96px_1fr_110px_120px] gap-2 a-label"><span>№</span><span>İfaçı</span><span>Yaş</span><span>Alət</span><span>Neçə ay</span><span>Rol</span></div>
        {program.map((t, i) => (
          <div key={i} className="grid grid-cols-2 md:grid-cols-[32px_2fr_96px_1fr_110px_120px] gap-2 items-center">
            <span className="hidden md:block a-mono text-[var(--slate)]">{String(i + 1).padStart(2, "0")}</span>
            <input name="p_performer" defaultValue={t.performer} placeholder={`Trek ${String(i + 1).padStart(2, "0")} · ifaçı`} aria-label={`Trek ${i + 1}: ifaçının adı`} className="a-input col-span-2 md:col-span-1" />
            <input name="p_age" type="number" inputMode="numeric" min={3} max={99} defaultValue={t.age ?? ""} placeholder="Yaş" aria-label={`Trek ${i + 1}: yaş`} className="a-input a-mono" />
            <select name="p_instrument" defaultValue={t.instrument_slug} aria-label={`Trek ${i + 1}: alət`} className="a-input">{instruments.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}{!instruments.some((x) => x.slug === t.instrument_slug) && <option value={t.instrument_slug}>{t.instrument_slug} (silinib)</option>}</select>
            <input name="p_months" type="number" inputMode="numeric" min={0} max={600} defaultValue={t.months_studying ?? ""} placeholder="Neçə ay" aria-label={`Trek ${i + 1}: neçə aydır oxuyur`} className="a-input a-mono" />
            <select name="p_teacher" defaultValue={t.is_teacher ? "1" : "0"} aria-label={`Trek ${i + 1}: rol`} className="a-input"><option value="0">Tələbə</option><option value="1">Müəllim</option></select>
          </div>
        ))}
        <FieldError name="program" />
      </fieldset>
      <label className="inline-flex items-center gap-3"><input type="checkbox" name="is_published" defaultChecked={c?.is_published ?? true} className="a-check" /> Saytda göstər</label>
      <FormActions cancelHref="/admin/concerts" />
    </AForm>
  );
}
