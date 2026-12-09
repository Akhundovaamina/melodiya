import Link from "next/link";
import { requireAdmin, INST_NAMES } from "@/lib/admin";
import { saveSettings, saveInstrument, saveTeacher, deleteTeacher, saveReview, setReviewApproval, deleteReview } from "../../actions";
import { AForm, Field, Submit, FormActions, ActionButton, ConfirmDelete } from "../form";
import { PageHead, EmptyState } from "../kit";

const TABS = [
  { k: "prices", l: "Qiymətlər və əlaqə" },
  { k: "instruments", l: "Alətlər" },
  { k: "teachers", l: "Müəllimlər" },
  { k: "reviews", l: "Rəylər" },
];

export default async function Content({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { sb } = await requireAdmin();
  const raw = (await searchParams).tab ?? "prices";
  const tab = TABS.some((t) => t.k === raw) ? raw : "prices";
  const action = tab === "teachers" ? <a href="#new-teacher" className="a-btn">+ Müəllim əlavə et</a>
    : tab === "reviews" ? <a href="#new-review" className="a-btn">+ Rəy əlavə et</a>
    : <a href="/" target="_blank" rel="noopener" className="a-btn-2">Saytda bax ↗</a>;
  return (
    <div className="max-w-[1100px]">
      <PageHead label="Sayt məzmunu" title="Məzmun" action={action} />
      <nav className="flex flex-wrap gap-2 -mt-2 mb-6" aria-label="Bölmələr">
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
  const { data: s, error } = await sb.from("settings").select("*").eq("id", 1).single();
  if (error || !s) throw new Error("settings: " + (error?.message ?? "boş"));
  const duetEach = Math.round(s.individual * (1 - s.duet_discount / 100));
  return (
    <AForm action={saveSettings} className="a-card p-6 grid gap-5">
      <div>
        <h2 className="a-h2">Qiymətlər</h2>
        <p className="mt-1 text-[15px] text-[var(--slate)]">Həftədə {s.base_lessons_per_week} dərs, AZN/ay. Saytdakı qiymət kartları və kalkulyator bu rəqəmlərdən hesablanır.</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Field name="individual" label="Fərdi, AZN"><input name="individual" type="number" inputMode="numeric" min={1} defaultValue={s.individual} className="a-input a-mono" /></Field>
        <Field name="group_price" label="Qrup, AZN"><input name="group_price" type="number" inputMode="numeric" min={1} defaultValue={s.group_price} className="a-input a-mono" /></Field>
        <Field name="duet_discount" label="Duet endirimi, %"><input name="duet_discount" type="number" inputMode="numeric" min={0} max={90} defaultValue={s.duet_discount} className="a-input a-mono" /></Field>
      </div>
      <p className="text-[15px] text-[var(--slate)]">Hazırda saytda Duet: nəfər üçün <span className="a-mono text-[var(--graphite)]">{duetEach} AZN</span>, ikinizə <span className="a-mono text-[var(--graphite)]">{duetEach * 2} AZN</span>.</p>
      <h2 className="a-h2 mt-2 pt-5 border-t border-[var(--line-light)]">Əlaqə</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field name="phone" label="Telefon"><input name="phone" type="tel" defaultValue={s.phone} className="a-input a-mono" placeholder="+994 50 123 45 67" /></Field>
        <Field name="whatsapp" label="WhatsApp (994…)"><input name="whatsapp" inputMode="numeric" defaultValue={s.whatsapp} className="a-input a-mono" placeholder="994501234567" /></Field>
        <Field name="instagram" label="Instagram"><input name="instagram" defaultValue={s.instagram} className="a-input" placeholder="melodiya.baku" /></Field>
        <Field name="address" label="Ünvan"><input name="address" defaultValue={s.address} className="a-input" /></Field>
        <Field name="map_url" label="Xəritə linki" className="sm:col-span-2"><input name="map_url" type="url" defaultValue={s.map_url} className="a-input" placeholder="https://maps.google.com/…" /></Field>
      </div>
      <FormActions cancelHref="/admin/content?tab=prices" />
    </AForm>
  );
}

async function Instruments({ sb }: { sb: SB }) {
  const { data, error } = await sb.from("instruments").select("*").order("sort");
  if (error) throw new Error("instruments: " + error.message);
  return (
    <div className="grid gap-4">
      {(data ?? []).map((i) => (
        <AForm key={i.id} action={saveInstrument} success={`${i.name} yadda saxlandı`} className="a-card p-6 grid gap-4">
          <input type="hidden" name="id" value={i.id} />
          <div className="flex items-center gap-3 flex-wrap">
            <span className="a-dot !w-4 !h-4" style={{ background: i.color, boxShadow: "inset 0 0 0 1px var(--inst-piano-edge)" }} />
            <h2 className="a-h2">{i.name}</h2>
            {i.is_published ? <span className="a-badge a-badge-dark">Saytda görünür</span> : <span className="a-badge a-badge-line">Gizli</span>}
          </div>
          <div className="grid md:grid-cols-[1fr_1.4fr_96px_96px] gap-4">
            <Field name="name" label="Ad"><input name="name" id={`in-name-${i.id}`} defaultValue={i.name} className="a-input" /></Field>
            <Field name="short" label="Yaş və format" hint="Məs.: 7+ yaş · fərdi / qrup"><input name="short" id={`in-short-${i.id}`} defaultValue={i.short} className="a-input" /></Field>
            <Field name="color" label="Rəng"><input name="color" id={`in-color-${i.id}`} type="color" defaultValue={i.color} className="a-input !p-1" /></Field>
            <Field name="sort" label="Sıra"><input name="sort" id={`in-sort-${i.id}`} type="number" defaultValue={i.sort} className="a-input a-mono" /></Field>
          </div>
          <Field name="for_who" label="Təsvir — kimin üçündür"><textarea name="for_who" id={`in-for-${i.id}`} defaultValue={i.for_who} className="a-input" /></Field>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <label className="inline-flex items-center gap-3"><input type="checkbox" name="is_published" defaultChecked={i.is_published} className="a-check" /> Saytda göstər</label>
            <Submit />
          </div>
        </AForm>
      ))}
      <p className="text-[14px] text-[var(--slate)]">Sayt AZ/EN/RU-dadır. Admin mətnləri AZ dilində saxlanılır; EN və RU-da alət adları və təsvirləri hazır tərcümə fayllarından gəlir.</p>
    </div>
  );
}

type T = { id: string; name: string; instrument_slug: string; experience_years: number; bio: string; photo_url: string | null; sort: number; is_published: boolean };

function TeacherForm({ t }: { t?: T }) {
  const k = t?.id ?? "new";
  return (
    <AForm action={saveTeacher} reset={!t} success={t ? `${t.name} yadda saxlandı` : "Müəllim əlavə olundu"} className="a-card p-6 grid md:grid-cols-[120px_minmax(0,1fr)] gap-6" id={t ? undefined : "new-teacher"}>
      {t && <input type="hidden" name="id" value={t.id} />}
      <div className="grid gap-2 content-start">
        {t?.photo_url
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={t.photo_url} alt={t.name} className="w-[120px] aspect-[4/5] object-cover rounded-[10px]" />
          : <div className="w-[120px] aspect-[4/5] rounded-[10px] bg-[var(--line-light)] grid place-items-center a-label">Foto yoxdur</div>}
      </div>
      <div className="grid gap-4 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="a-h2 mr-2">{t ? t.name : "Yeni müəllim"}</h2>
          {t && (t.is_published ? <span className="a-badge a-badge-dark">Saytda görünür</span> : <span className="a-badge a-badge-line">Gizli</span>)}
        </div>
        <div className="grid md:grid-cols-[1.4fr_1fr_110px_90px] gap-4">
          <Field name="name" label="Ad Soyad"><input name="name" id={`t-name-${k}`} defaultValue={t?.name} className="a-input" /></Field>
          <Field name="instrument_slug" label="Alət"><select name="instrument_slug" id={`t-inst-${k}`} defaultValue={t?.instrument_slug ?? "piano"} className="a-input">{Object.entries(INST_NAMES).map(([key, v]) => <option key={key} value={key}>{v}</option>)}</select></Field>
          <Field name="experience_years" label="Təcrübə, il"><input name="experience_years" id={`t-exp-${k}`} type="number" min={0} defaultValue={t?.experience_years ?? 1} className="a-input a-mono" /></Field>
          <Field name="sort" label="Sıra"><input name="sort" id={`t-sort-${k}`} type="number" defaultValue={t?.sort ?? 10} className="a-input a-mono" /></Field>
        </div>
        <Field name="bio" label="Qısa bio"><textarea name="bio" id={`t-bio-${k}`} defaultValue={t?.bio} className="a-input" /></Field>
        <Field name="photo" label={t?.photo_url ? "Fotonu dəyiş" : "Foto"} hint="JPG, PNG və ya WEBP · 4 MB-a qədər · şaquli (4:5) tövsiyə olunur"><input name="photo" id={`t-photo-${k}`} type="file" accept="image/jpeg,image/png,image/webp" className="a-input !h-auto py-2" /></Field>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <label className="inline-flex items-center gap-3"><input type="checkbox" name="is_published" defaultChecked={t?.is_published ?? true} className="a-check" /> Saytda göstər</label>
          <div className="flex items-center gap-2">
            {t && <ConfirmDelete action={deleteTeacher} id={t.id} title={`${t.name} silinsin?`} text="Müəllim saytdan və admindən silinəcək. Ona yazılmış mesajlar qalır. Bu əməliyyatı geri qaytarmaq olmur." />}
            <Submit>{t ? "Yadda saxla" : "+ Müəllim əlavə et"}</Submit>
          </div>
        </div>
      </div>
    </AForm>
  );
}

async function Teachers({ sb }: { sb: SB }) {
  const { data, error } = await sb.from("teachers").select("*").order("sort");
  if (error) throw new Error("teachers: " + error.message);
  const list = (data ?? []) as T[];
  return (
    <div className="grid gap-4">
      {list.map((t) => <TeacherForm key={t.id} t={t} />)}
      {!list.length && <div className="a-card"><EmptyState title="Hələ müəllim yoxdur" text="Aşağıdakı formadan ilk müəllimi əlavə et — saytda “Müəllimlər” bölməsində görünəcək." /></div>}
      <TeacherForm />
    </div>
  );
}

async function Reviews({ sb }: { sb: SB }) {
  const { data, error } = await sb.from("reviews").select("*").order("created_at", { ascending: false });
  if (error) throw new Error("reviews: " + error.message);
  const list = data ?? [];
  const pending = list.filter((r) => !r.is_approved).length;
  return (
    <div className="grid gap-4">
      <p className="text-[15px] text-[var(--slate)]">Saytda yalnız təsdiqlənmiş rəylər görünür. {pending ? <span className="a-badge a-badge-tint ml-1">{pending} təsdiq gözləyir</span> : null}</p>
      {list.map((r) => (
        <article key={r.id} className="a-card p-6 grid gap-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap"><b>{r.author}</b>{r.age && <span className="a-badge a-badge-line">{r.age} yaş</span>}<span className="a-badge a-badge-line">{r.role === "parent" ? "Valideyn" : "Tələbə"}</span>
              {r.is_approved ? <span className="a-badge a-badge-dark">Təsdiqlənib · saytda</span> : <span className="a-badge a-badge-tint">Gözləyir</span>}</div>
            <div className="flex items-center gap-2">
              <ActionButton action={setReviewApproval} fields={{ id: r.id, to: r.is_approved ? "0" : "1" }} className={r.is_approved ? "a-btn-2 a-btn-sm" : "a-btn a-btn-sm"}>{r.is_approved ? "Saytdan çıxar" : "Təsdiqlə"}</ActionButton>
              <ConfirmDelete action={deleteReview} id={r.id} title="Rəy silinsin?" text={`${r.author} — bu əməliyyatı geri qaytarmaq olmur.`} />
            </div>
          </div>
          <p className="font-display italic text-[20px] leading-snug">“{r.text}”</p>
        </article>
      ))}
      {!list.length && <div className="a-card"><EmptyState title="Hələ rəy yoxdur" text="Valideyn və tələbələrdən gələn rəyləri aşağıdakı formadan əlavə et." action={<a href="#new-review" className="a-btn">+ Rəy əlavə et</a>} /></div>}
      <AForm action={saveReview} reset success="Rəy əlavə olundu" className="a-card p-6 grid gap-4" id="new-review">
        <h2 className="a-h2">Yeni rəy</h2>
        <div className="grid md:grid-cols-[1fr_110px_160px] gap-4">
          <Field name="author" label="Müəllif"><input name="author" className="a-input" /></Field>
          <Field name="age" label="Yaş"><input name="age" type="number" min={3} className="a-input a-mono" /></Field>
          <Field name="role" label="Kim"><select name="role" className="a-input"><option value="parent">Valideyn</option><option value="student">Tələbə</option></select></Field>
        </div>
        <Field name="text" label="Rəy"><textarea name="text" className="a-input" /></Field>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <label className="inline-flex items-center gap-3"><input type="checkbox" name="is_approved" className="a-check" /> Dərhal təsdiqlə və saytda göstər</label>
          <div className="flex gap-2"><button type="reset" className="a-btn-2">Ləğv et</button><Submit>Əlavə et</Submit></div>
        </div>
      </AForm>
    </div>
  );
}
