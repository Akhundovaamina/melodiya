import Link from "next/link";
import { requireAdmin, getCatalog, fmtTime, STATUS, FORMAT_NAMES } from "@/lib/admin";
import { setRequestStatus, deleteRequest } from "../../actions";
import { RowMenu, MenuDivider } from "../ui";
import { Icon } from "../icons";
import { AForm, Field, Submit, ConfirmDelete, StatusSelect } from "../form";
import { PageHead, EmptyState, instDot } from "../kit";

type SPv = { instrument?: string; status?: string; age?: string; q?: string };
type Row = { id: string; name: string; phone: string; for_whom: string; child_name: string | null; child_age: number | null; instrument_slug: string | null; instrument_name: string | null; age_group: string; format: string; lessons_per_week: number; preferred_time: string; status: string; admin_note: string | null; created_at: string };

/** "09.12.2026 · 04:54" (Bakı vaxtı) */
const fmtDate = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + 4 * 3600e3), p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCDate())}.${p(d.getUTCMonth() + 1)}.${d.getUTCFullYear()} · ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
};
const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;
const cleanQ = (q?: string) => (q ?? "").replace(/[%,()*\\]/g, " ").trim().slice(0, 60);

function chipHref(sp: SPv, key: keyof SPv, value?: string) {
  const q = new URLSearchParams();
  Object.entries({ ...sp, [key]: value }).forEach(([k, v]) => { if (v) q.set(k, v); });
  const s = q.toString();
  return `/admin/requests${s ? `?${s}` : ""}`;
}

function Actions({ r }: { r: Row }) {
  return (
    <RowMenu>
      <AForm action={setRequestStatus} className="grid gap-2 p-2" success="Qeyd yadda saxlandı">
        <input type="hidden" name="id" value={r.id} />
        <Field name="admin_note" label="Qeyd">
          <textarea id={`note-${r.id}`} name="admin_note" defaultValue={r.admin_note ?? ""} className="a-input !min-h-[72px] !text-[14px]" placeholder="Məs.: cümə axşamı 18:00 təyin olundu" />
        </Field>
        <Submit className="a-btn a-btn-sm justify-self-end">Yadda saxla</Submit>
      </AForm>
      <a href={tel(r.phone)} role="menuitem" className="a-menu-item">{Icon.phone}Zəng et</a>
      <a href={`https://wa.me/${r.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener" role="menuitem" className="a-menu-item">{Icon.chat}WhatsApp-da yaz ↗</a>
      <MenuDivider />
        <ConfirmDelete asMenuItem icon={Icon.trash} action={deleteRequest} id={r.id} title="Müraciət silinsin?" text={`${r.name} — ${r.phone}. Bu əməliyyatı geri qaytarmaq olmur.`} />
    </RowMenu>
  );
}

/** Kim: uşaq üçündürsə əvvəl uşaq, altında valideyn */
function Who({ r }: { r: Row }) {
  return r.for_whom === "child" ? (
    <div className="grid gap-0.5 min-w-0">
      <span className="flex items-center gap-2 flex-wrap"><span className="font-medium">{r.child_name}</span><span className="a-badge a-badge-line">{r.child_age} yaş · uşaq</span></span>
      <span className="text-[13px] text-[var(--slate)]">Valideyn: {r.name}</span>
      {r.admin_note && <span className="text-[13px] text-[var(--slate)] italic">“{r.admin_note}”</span>}
    </div>
  ) : (
    <div className="grid gap-0.5 min-w-0">
      <span className="font-medium">{r.name}</span>
      {r.admin_note && <span className="text-[13px] text-[var(--slate)] italic">“{r.admin_note}”</span>}
    </div>
  );
}

export default async function Requests({ searchParams }: { searchParams: Promise<SPv> }) {
  const { sb } = await requireAdmin();
  const sp = await searchParams;
  const q = cleanQ(sp.q);
  const cat = await getCatalog(sb);
  let query = sb.from("trial_requests").select("*").order("created_at", { ascending: false }).limit(500);
  if (sp.instrument) query = sp.instrument === "unsure" ? query.is("instrument_slug", null) : query.eq("instrument_slug", sp.instrument);
  if (sp.status) query = query.eq("status", sp.status);
  if (sp.age) query = query.eq("age_group", sp.age);
  if (q) query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%,child_name.ilike.%${q}%`);
  const { data, error } = await query;
  if (error) throw new Error("requests: " + error.message);
  const rows = (data ?? []) as Row[];
  const filtered = !!(sp.instrument || sp.status || sp.age || q);
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();
  const inst = (r: Row) => <span className="inline-flex items-center gap-2"><span className="a-dot shrink-0" style={instDot(cat.instColor(r.instrument_slug))} />{cat.instName(r.instrument_slug, r.instrument_name)}</span>;

  return (
    <div className="max-w-[1280px]">
      <PageHead label="Sınaq dərsi" title="Müraciətlər" sub={`${rows.length} müraciət${filtered ? " · filtrlənib" : ""}`} action={<a href={`/admin/export${qs ? `?${qs}` : ""}`} className="a-btn">CSV yüklə</a>} />

      <div className="grid gap-3 mb-6">
        <form role="search" action="/admin/requests" className="flex gap-2 max-w-[520px]">
          {sp.instrument && <input type="hidden" name="instrument" value={sp.instrument} />}
          {sp.status && <input type="hidden" name="status" value={sp.status} />}
          {sp.age && <input type="hidden" name="age" value={sp.age} />}
          <label htmlFor="rq-search" className="sr-only">Axtar</label>
          <input id="rq-search" name="q" type="search" defaultValue={q} placeholder="Ad, uşağın adı və ya telefon" className="a-input" />
          <button className="a-btn-2">Axtar</button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <span className="a-label w-20">Alət</span>
          <Link href={chipHref(sp, "instrument")} className="a-chip" aria-current={!sp.instrument}>Hamısı</Link>
          {cat.instruments.map((i) => (
            <Link key={i.slug} href={chipHref(sp, "instrument", i.slug)} className="a-chip" aria-current={sp.instrument === i.slug}><span className="a-dot" style={instDot(i.color)} />{i.name}</Link>
          ))}
          <Link href={chipHref(sp, "instrument", "unsure")} className="a-chip" aria-current={sp.instrument === "unsure"}><span className="a-dot" style={instDot(null)} />Bilmir</Link>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="a-label w-20">Yaş qrupu</span>
          <Link href={chipHref(sp, "age")} className="a-chip" aria-current={!sp.age}>Hamısı</Link>
          {cat.ageGroups.map((a) => <Link key={a.code} href={chipHref(sp, "age", a.code)} className="a-chip a-mono" aria-current={sp.age === a.code}>{a.label}</Link>)}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="a-label w-20">Status</span>
          <Link href={chipHref(sp, "status")} className="a-chip" aria-current={!sp.status}>Hamısı</Link>
          {STATUS.map((s) => <Link key={s.v} href={chipHref(sp, "status", s.v)} className="a-chip" aria-current={sp.status === s.v}>{s.l}</Link>)}
        </div>
      </div>

      {!rows.length ? (
        <div className="a-card">
          {filtered
            ? <EmptyState title="Uyğun müraciət tapılmadı" text="Filtri və ya axtarış sözünü dəyiş." action={<Link href="/admin/requests" className="a-btn">Filtrləri sıfırla</Link>} />
            : <EmptyState title="Hələ müraciət yoxdur" text="Saytdakı “Pulsuz sınaq dərsinə yazıl” formasından gələn müraciətlər burada görünəcək." action={<a href="/#form" target="_blank" rel="noopener" className="a-btn">Formaya bax ↗</a>} />}
        </div>
      ) : (
        <>
          {/* Geniş ekran: cədvəl (ekrana sığır, üfüqi scroll yoxdur) */}
          <div className="a-card hidden min-[1320px]:block">
            <table className="a-table a-table-tight">
              <thead><tr><th>Ad</th><th>Telefon</th><th>Alət</th><th>Yaş</th><th>Format</th><th>Status</th><th>Tarix</th><th className="w-12"><span className="sr-only">Əməliyyatlar</span></th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="min-w-[150px]"><Who r={r} /></td>
                    <td className="a-mono !text-[13.5px] whitespace-nowrap"><a href={tel(r.phone)} className="hover:text-[var(--ember-700)]">{r.phone}</a></td>
                    <td>{inst(r)}</td>
                    <td className="a-mono whitespace-nowrap">{cat.ageLabel(r.age_group)}</td>
                    <td>{FORMAT_NAMES[r.format]} <span className="a-mono text-[13px] text-[var(--slate)] whitespace-nowrap">· {r.lessons_per_week}×</span>{r.preferred_time && <span className="block text-[13px] text-[var(--slate)]">{fmtTime(r.preferred_time)}</span>}</td>
                    <td><StatusSelect action={setRequestStatus} id={r.id} value={r.status} options={[...STATUS]} /></td>
                    <td className="a-mono text-[var(--slate)] whitespace-nowrap">{fmtDate(r.created_at)}</td>
                    <td className="text-right"><Actions r={r} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobil / planşet: kart siyahısı */}
          <ul className="min-[1320px]:hidden grid gap-3 md:grid-cols-2">
            {rows.map((r) => (
              <li key={r.id} className="a-card p-4 grid gap-3">
                <div className="flex items-start justify-between gap-3">
                  <Who r={r} />
                  <Actions r={r} />
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px]">
                  {inst(r)}
                  <span className="a-mono">{cat.ageLabel(r.age_group)}</span>
                  <span>{FORMAT_NAMES[r.format]} · {r.lessons_per_week}×</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <a href={tel(r.phone)} className="a-mono">{r.phone}</a>
                  <StatusSelect action={setRequestStatus} id={r.id} value={r.status} options={[...STATUS]} />
                </div>
                <p className="a-mono text-[var(--slate)]">{fmtDate(r.created_at)}{r.preferred_time && <span style={{ fontFamily: "var(--ff-body)" }}> · {fmtTime(r.preferred_time)}</span>}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
