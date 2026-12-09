import Link from "next/link";
import { requireAdmin, INST_NAMES } from "@/lib/admin";
import { saveSettings, saveInstrument, saveTeacher, deleteTeacher, saveReview, setReviewApproval, deleteReview } from "../../actions";
import { ConfirmButton } from "../ui";
import { PageHead, FormActions } from "../kit";

const TABS = [
  { k: "prices", l: "Qiymətlər və əlaqə" },
  { k: "instruments", l: "Alətlər" },
  { k: "teachers", l: "Müəllimlər" },
  { k: "reviews", l: "Rəylər" },
];

export default async function Content({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { sb } = await requireAdmin();
  const tab = (await searchParams).tab ?? "prices";
  return (
    <div className="grid gap-6 max-w-[1100px]">
      <PageHead label="Sayt məzmunu" title="Məzmun" action={<a href="/" target="_blank" rel="noopener" className="a-btn-2">Saytda bax ↗</a>} />
      <nav className="flex flex-wrap gap-2 -mt-2" aria-label="Bölmələr">
        {TABS.map((t) => <Link key={t.k} href={`/admin/content?tab=${t.k}`} className="a-chip" aria-current={tab === t.k}>{t.l}</Link>)}
      </nav>
      {tab === "prices" && <Prices sb={sb} />}
      {tab === "instruments" && <Instruments sb={sb} />}
      {tab === "teachers" && <Teachers sb={sb} />}
      {tab === "reviews" && <Reviews sb={sb} />}
    </div>
  );
}

type SB = Awaited<ReturnType<typeof requireAdmin>>["sb"];

async function Prices({ sb }: { sb: SB }) {
  const { data: s } = await sb.from("settings").select("*").eq("id", 1).single();
  if (!s) return <p>Parametrlər tapılmadı.</p>;
  const duetEach = Math.round(s.individual * (1 - s.duet_discount / 100));
  return (
    <form action={saveSettings} className="a-card p-6 grid gap-5">
      <h2 className="a-h2">Qiymətlər (həftədə {s.base_lessons_per_week} dərs, AZN/ay)</h2>
      <div className="grid sm:grid-cols-3 gap-3">
        <label className="a-field"><span className="a-label">Fərdi</span><input name="individual" type="number" min={0} defaultValue={s.individual} className="a-input" /></label>
        <label className="a-field"><span className="a-label">Qrup</span><input name="group_price" type="number" min={0} defaultValue={s.group_price} className="a-input" /></label>
        <label className="a-field"><span className="a-label">Duet endirimi, %</span><input name="duet_discount" type="number" min={0} max={90} defaultValue={s.duet_discount} className="a-input" /></label>
      </div>
      <p className="text-[15px] text-[var(--slate)]">İndi saytda Duet: nəfər üçün {duetEach} AZN, ikinizə {duetEach * 2} AZN. Dəyişiklik saytda və kalkulyatorda dərhal yenilənir.</p>
      <h2 className="mt-2">Əlaqə</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="a-field"><span className="a-label">Telefon</span><input name="phone" defaultValue={s.phone} className="a-input" /></label>
        <label className="a-field"><span className="a-label">WhatsApp (yalnız rəqəmlər, 994…)</span><input name="whatsapp" defaultValue={s.whatsapp} className="a-input" /></label>
        <label className="a-field"><span className="a-label">Instagram</span><input name="instagram" defaultValue={s.instagram} className="a-input" /></label>
        <label className="a-field"><span className="a-label">Ünvan</span><input name="address" defaultValue={s.address} className="a-input" /></label>
        <label className="grid gap-1 sm:col-span-2"><span className="a-label">Xəritə linki</span><input name="map_url" defaultValue={s.map_url} className="a-input" /></label>
      </div>
      <FormActions />
    </form>
  );
}

async function Instruments({ sb }: { sb: SB }) {
  const { data } = await sb.from("instruments").select("*").order("sort");
  return (
    <div className="grid gap-3">
      {(data ?? []).map((i) => (
        <form key={i.id} action={saveInstrument} className="a-card p-5 grid gap-3">
          <input type="hidden" name="id" value={i.id} />
          <div className="flex items-center gap-3"><span className="a-dot !w-4 !h-4" style={{ background: i.color, boxShadow: "inset 0 0 0 1px var(--inst-piano-edge)" }} /><h2 className="a-h2">{i.name}</h2><span className="a-badge a-badge-line">{i.slug}</span></div>
          <div className="grid md:grid-cols-[1fr_1fr_120px_100px] gap-3">
            <label className="a-field"><span className="a-label">Ad</span><input name="name" defaultValue={i.name} className="a-input" /></label>
            <label className="a-field"><span className="a-label">Qısa təsvir</span><input name="short" defaultValue={i.short} className="a-input" /></label>
            <label className="a-field"><span className="a-label">Rəng</span><input name="color" type="color" defaultValue={i.color} className="a-input !p-1" /></label>
            <label className="a-field"><span className="a-label">Sıra</span><input name="sort" type="number" defaultValue={i.sort} className="a-input" /></label>
          </div>
          <label className="a-field"><span className="a-label">Kimin üçün</span><textarea name="for_who" defaultValue={i.for_who} className="a-input" /></label>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <label className="inline-flex items-center gap-3"><input type="checkbox" name="is_published" defaultChecked={i.is_published} className="a-check" /> Saytda göstər</label>
            <button className="a-btn">Yadda saxla</button>
          </div>
        </form>
      ))}
      <p className="text-[14px] text-[var(--slate)]">Qeyd: sayt AZ/EN/RU-dadır. Admin mətnləri bir dildə (AZ) saxlanılır; EN və RU-da alət adları və təsvirləri hazır tərcümə fayllarından gəlir.</p>
    </div>
  );
}

async function Teachers({ sb }: { sb: SB }) {
  const { data } = await sb.from("teachers").select("*").order("sort");
  const Row = ({ t }: { t?: { id: string; name: string; instrument_slug: string; experience_years: number; bio: string; photo_url: string | null; sort: number; is_published: boolean } }) => (
    <form action={saveTeacher} className="a-card p-5 grid md:grid-cols-[120px_1fr] gap-5">
      {t && <input type="hidden" name="id" value={t.id} />}
      <div>
        {t?.photo_url
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={t.photo_url} alt={t.name} className="w-[120px] aspect-[4/5] object-cover rounded-[12px]" />
          : <div className="w-[120px] aspect-[4/5] rounded-[12px] bg-[var(--line-light)] grid place-items-center a-label">Foto</div>}
      </div>
      <div className="grid gap-3">
        <div className="grid md:grid-cols-[1.4fr_1fr_120px_90px] gap-3">
          <label className="a-field"><span className="a-label">Ad Soyad</span><input name="name" required defaultValue={t?.name} className="a-input" /></label>
          <label className="a-field"><span className="a-label">Alət</span><select name="instrument_slug" defaultValue={t?.instrument_slug ?? "piano"} className="a-input">{Object.entries(INST_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="a-field"><span className="a-label">Təcrübə (il)</span><input name="experience_years" type="number" min={0} defaultValue={t?.experience_years ?? 1} className="a-input" /></label>
          <label className="a-field"><span className="a-label">Sıra</span><input name="sort" type="number" defaultValue={t?.sort ?? 10} className="a-input" /></label>
        </div>
        <label className="a-field"><span className="a-label">Qısa bio</span><textarea name="bio" defaultValue={t?.bio} className="a-input" /></label>
        <label className="a-field"><span className="a-label">Foto (JPG/PNG/WEBP, 4 MB-a qədər)</span><input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="a-input" /></label>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <label className="inline-flex items-center gap-3"><input type="checkbox" name="is_published" defaultChecked={t?.is_published ?? true} className="a-check" /> Saytda göstər</label>
          <button className="a-btn">{t ? "Yadda saxla" : "+ Müəllim əlavə et"}</button>
        </div>
      </div>
    </form>
  );
  return (
    <div className="grid gap-3">
      {(data ?? []).map((t) => (
        <div key={t.id} className="grid gap-2">
          <Row t={t} />
          <div className="flex justify-end"><ConfirmButton action={deleteTeacher} id={t.id} label={`${t.name} — sil`} confirm="Müəllim silinsin? Geri qaytarmaq olmur." /></div>
        </div>
      ))}
      <h2 className="a-h2 mt-4">Yeni müəllim</h2>
      <Row />
    </div>
  );
}

async function Reviews({ sb }: { sb: SB }) {
  const { data } = await sb.from("reviews").select("*").order("created_at", { ascending: false });
  return (
    <div className="grid gap-3">
      {(data ?? []).map((r) => (
        <div key={r.id} className="a-card p-5 grid gap-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap"><b>{r.author}</b>{r.age && <span className="a-badge a-badge-line">{r.age} yaş</span>}<span className="a-badge a-badge-line">{r.role === "parent" ? "Valideyn" : "Tələbə"}</span>
              {r.is_approved ? <span className="a-badge a-badge-dark">Təsdiqlənib · saytda</span> : <span className="a-badge a-badge-tint">Gözləyir</span>}</div>
            <div className="flex gap-2">
              <form action={setReviewApproval}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="to" value={r.is_approved ? "0" : "1"} /><button className={r.is_approved ? "a-btn-2 a-btn-sm" : "a-btn a-btn-sm"}>{r.is_approved ? "Rədd et" : "Təsdiqlə"}</button></form>
              <ConfirmButton action={deleteReview} id={r.id} label="Sil" confirm="Rəy silinsin?" />
            </div>
          </div>
          <p className="font-display italic text-[20px] leading-snug">“{r.text}”</p>
        </div>
      ))}
      <form action={saveReview} className="a-card p-5 grid gap-3">
        <h2 className="a-h2">Yeni rəy</h2>
        <div className="grid md:grid-cols-[1fr_120px_160px] gap-3">
          <label className="a-field"><span className="a-label">Müəllif</span><input name="author" required className="a-input" /></label>
          <label className="a-field"><span className="a-label">Yaş</span><input name="age" type="number" className="a-input" /></label>
          <label className="a-field"><span className="a-label">Kim</span><select name="role" className="a-input"><option value="parent">Valideyn</option><option value="student">Tələbə</option></select></label>
        </div>
        <label className="a-field"><span className="a-label">Rəy</span><textarea name="text" required className="a-input" /></label>
        <div className="flex items-center justify-between gap-4 flex-wrap"><label className="inline-flex items-center gap-3"><input type="checkbox" name="is_approved" className="a-check" /> Dərhal təsdiqlə</label><button className="a-btn">Əlavə et</button></div>
      </form>
    </div>
  );
}
