import Link from "next/link";
import { requireAdmin, STATUS, INST_NAMES, AGE_GROUPS, FORMAT_NAMES } from "@/lib/admin";
import { setRequestStatus, deleteRequest } from "../../actions";
import { ConfirmButton } from "../ui";

type SP = Promise<{ instrument?: string; age?: string; status?: string }>;

export default async function Requests({ searchParams }: { searchParams: SP }) {
  const { sb } = await requireAdmin();
  const sp = await searchParams;
  let q = sb.from("trial_requests").select("*").order("created_at", { ascending: false }).limit(500);
  if (sp.instrument) q = q.eq("instrument_slug", sp.instrument);
  if (sp.age) q = q.eq("age_group", sp.age);
  if (sp.status) q = q.eq("status", sp.status);
  const { data: rows, error } = await q;
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="a-label">Sınaq dərsi</p><h1 className="mt-1">Müraciətlər</h1></div>
        <a href={`/admin/export${qs ? `?${qs}` : ""}`} className="a-btn-ghost">CSV yüklə</a>
      </div>

      <form className="a-card p-4 flex flex-wrap gap-3 items-end">
        <label className="grid gap-1"><span className="a-label">Alət</span>
          <select name="instrument" defaultValue={sp.instrument ?? ""} className="a-input min-w-[160px]">
            <option value="">Hamısı</option>
            {Object.entries(INST_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select></label>
        <label className="grid gap-1"><span className="a-label">Yaş qrupu</span>
          <select name="age" defaultValue={sp.age ?? ""} className="a-input min-w-[140px]">
            <option value="">Hamısı</option>
            {AGE_GROUPS.map((a) => <option key={a} value={a}>{a.replace("-", "–")}</option>)}
          </select></label>
        <label className="grid gap-1"><span className="a-label">Status</span>
          <select name="status" defaultValue={sp.status ?? ""} className="a-input min-w-[180px]">
            <option value="">Hamısı</option>
            {STATUS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
          </select></label>
        <button className="a-btn">Filtrlə</button>
        {qs && <Link href="/admin/requests" className="a-btn-ghost">Təmizlə</Link>}
      </form>

      {error && <p className="text-[var(--ember-900)]">Xəta: {error.message}</p>}
      <div className="a-card overflow-x-auto">
        <table className="a-table min-w-[900px]">
          <thead><tr><th>Tarix</th><th>Kim</th><th>Telefon</th><th>Alət</th><th>Yaş</th><th>Format · vaxt</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {(rows ?? []).map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap text-[var(--slate)]">{new Date(r.created_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</td>
                <td>
                  <b>{r.name}</b>
                  {r.for_whom === "child" && <div className="text-[14px] text-[var(--slate)]">Uşaq: {r.child_name}, {r.child_age} yaş</div>}
                </td>
                <td className="whitespace-nowrap"><a href={`tel:${String(r.phone).replace(/\s/g, "")}`} className="underline decoration-[var(--stone)]">{r.phone}</a></td>
                <td className="whitespace-nowrap">
                  <span className="inline-flex items-center gap-2"><span className="a-dot" style={{ background: r.instrument_slug ? `var(--inst-${r.instrument_slug})` : "var(--stone)", boxShadow: "inset 0 0 0 1px rgb(0 0 0 / .1)" }} />{r.instrument_slug ? INST_NAMES[r.instrument_slug] : "Bilmir"}</span>
                </td>
                <td className="whitespace-nowrap">{String(r.age_group).replace("-", "–")}</td>
                <td className="text-[14px]">{FORMAT_NAMES[r.format]} · {r.lessons_per_week}×<div className="text-[var(--slate)]">{r.preferred_time}</div></td>
                <td>
                  <form action={setRequestStatus} className="grid gap-2 min-w-[190px]">
                    <input type="hidden" name="id" value={r.id} />
                    <select name="status" defaultValue={r.status} className="a-input">
                      {STATUS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
                    </select>
                    <input name="admin_note" defaultValue={r.admin_note ?? ""} placeholder="Qeyd" className="a-input" />
                    <button className="a-btn-ghost">Yadda saxla</button>
                  </form>
                </td>
                <td><ConfirmButton action={deleteRequest} id={r.id} label="Sil" confirm="Bu müraciət silinsin? Geri qaytarmaq olmur." /></td>
              </tr>
            ))}
            {!rows?.length && <tr><td colSpan={8} className="text-center text-[var(--slate)] py-10">Müraciət yoxdur.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
