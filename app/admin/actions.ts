"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/admin";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/lib/supabase/config";
import type { Res } from "./result";
import { slugify } from "@/lib/slug";

/* ---------- köməkçilər ---------- */
const str = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);
const num = (f: FormData, k: string) => { const s = String(f.get(k) ?? "").trim(); if (!s) return null; const n = Number(s); return Number.isFinite(n) ? Math.trunc(n) : NaN; };
const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
const ok = (msg?: string): Res => ({ ok: true, msg });
const bad = (fields: Record<string, string>, error = "Formada düzəliş lazımdır — qeyd olunan sahələrə bax."): Res => ({ ok: false, error, fields });
const dbFail = (e: { message?: string; code?: string } | null): Res => {
  console.error("[admin]", e?.code, e?.message);
  if (e?.code === "42501") return { ok: false, error: "Bu əməliyyat üçün icazə yoxdur. Yenidən daxil ol." };
  return { ok: false, error: "Yadda saxlanmadı: bazaya yazmaq alınmadı. Yenidən cəhd et." };
};
const digits = (s: string) => s.replace(/\D/g, "");
const validPhone = (s: string) => /^[+\d\s()-]+$/.test(s) && digits(s).length >= 9 && digits(s).length <= 15;
const validUrl = (s: string) => /^https:\/\/[^\s]+$/i.test(s);
function refresh(...paths: string[]) { revalidatePath("/"); revalidatePath("/konsertler/[slug]", "page"); paths.forEach((p) => revalidatePath(p)); }

/* ---------- Müraciətlər ---------- */
export async function setRequestStatus(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const patch: Record<string, string | null> = {};
  if (f.has("status")) {
    const status = str(f, "status");
    if (!["new", "called", "scheduled", "enrolled"].includes(status)) return { ok: false, error: "Yanlış status." };
    patch.status = status;
  }
  if (f.has("admin_note")) {
    const note = str(f, "admin_note", 2000);
    if (note.length > 1000) return bad({ admin_note: "Qeyd 1000 simvoldan uzun ola bilməz." });
    patch.admin_note = note || null;
  }
  const { error } = await sb.from("trial_requests").update(patch).eq("id", str(f, "id"));
  if (error) return dbFail(error);
  refresh("/admin/requests", "/admin");
  return ok(f.has("admin_note") ? "Qeyd yadda saxlandı" : "Status yeniləndi");
}
export async function deleteRequest(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("trial_requests").delete().eq("id", str(f, "id"));
  if (error) return dbFail(error);
  refresh("/admin/requests", "/admin");
  return ok("Müraciət silindi");
}

/* ---------- Konsertlər ---------- */
export async function saveConcert(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const id = str(f, "id");
  const e: Record<string, string> = {};
  const title = str(f, "title", 200);
  const date = str(f, "date"), time = str(f, "time") || "18:00";
  const limit = num(f, "seat_limit");
  const video = str(f, "video_url", 500);
  if (!title) e.title = "Konsertin adını yaz.";
  else if (title.length > 120) e.title = "Ad 120 simvoldan uzun ola bilməz.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) e.date = "Tarixi seç.";
  if (!/^\d{2}:\d{2}$/.test(time)) e.time = "Saatı seç.";
  const starts = new Date(`${date}T${time}:00+04:00`);
  if (!e.date && !e.time && !id && starts.getTime() < Date.now()) e.date = "Keçmiş tarix seçilə bilməz.";
  if (limit === null || Number.isNaN(limit) || limit < 1 || limit > 2000) e.seat_limit = "1 ilə 2000 arasında rəqəm yaz.";
  if (video && !(validUrl(video) || /^\/[\w\-./]+\.(mp4|webm)$/i.test(video))) e.video_url = "https:// ilə başlayan link və ya /concert/… faylı olmalıdır.";

  const performers = f.getAll("p_performer").map(String);
  const program = performers.map((p, i) => ({
    performer: p.trim().slice(0, 80),
    age: parseInt(String(f.getAll("p_age")[i] ?? ""), 10) || null,
    instrument_slug: String(f.getAll("p_instrument")[i] ?? "piano"),
    months_studying: parseInt(String(f.getAll("p_months")[i] ?? ""), 10) || null,
    is_teacher: String(f.getAll("p_teacher")[i] ?? "") === "1",
  })).filter((r) => r.performer);
  if (program.some((r) => r.age !== null && (r.age < 3 || r.age > 99))) e.program = "İfaçının yaşı 3–99 arasında olmalıdır.";
  else if (program.some((r) => r.months_studying !== null && (r.months_studying < 0 || r.months_studying > 600))) e.program = "“Neçə ay” 0–600 arasında olmalıdır.";
  if (Object.keys(e).length) return bad(e);

  const row = { title, starts_at: starts.toISOString(), venue: str(f, "venue", 160), seat_limit: limit!, caption: str(f, "caption", 200), video_url: video || null, is_published: bool(f, "is_published"), program };
  const { error } = id ? await sb.from("concerts").update(row).eq("id", id) : await sb.from("concerts").insert(row);
  if (error) return dbFail(error);
  refresh("/admin/concerts", "/admin");
  return ok(id ? "Konsert yeniləndi" : "Konsert əlavə olundu");
}
export async function deleteConcert(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("concerts").delete().eq("id", str(f, "id"));
  if (error) return dbFail(error);
  refresh("/admin/concerts", "/admin");
  return ok("Konsert silindi");
}
export async function setConcertLimit(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const id = str(f, "id");
  const limit = num(f, "seat_limit");
  if (limit === null || Number.isNaN(limit) || limit < 1 || limit > 2000) return bad({ seat_limit: "1 ilə 2000 arasında rəqəm yaz." });
  const { data: regs } = await sb.from("concert_registrations").select("seats").eq("concert_id", id).eq("waitlist", false);
  const taken = (regs ?? []).reduce((s, r) => s + r.seats, 0);
  if (limit < taken) return bad({ seat_limit: `Artıq ${taken} nəfər qeydiyyatdadır — limit bundan az ola bilməz.` });
  const { error } = await sb.from("concerts").update({ seat_limit: limit }).eq("id", id);
  if (error) return dbFail(error);
  refresh("/admin/concerts", "/admin");
  return ok(`Limit ${limit} oldu · saytda ${limit - taken} yer qalır`);
}
export async function toggleConcertPublished(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const to = str(f, "to") === "1";
  const { error } = await sb.from("concerts").update({ is_published: to }).eq("id", str(f, "id"));
  if (error) return dbFail(error);
  refresh("/admin/concerts", "/admin");
  return ok(to ? "Konsert saytda göstərilir" : "Konsert saytda gizlədildi");
}
export async function moveRegistration(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const toWait = str(f, "to") === "wait";
  const { error } = await sb.from("concert_registrations").update({ waitlist: toWait }).eq("id", str(f, "id"));
  if (error) return dbFail(error);
  refresh("/admin/concerts", "/admin");
  return ok(toWait ? "Gözləmə siyahısına köçürüldü" : "Qonaq siyahısına qaytarıldı");
}
export async function deleteRegistration(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("concert_registrations").delete().eq("id", str(f, "id"));
  if (error) return dbFail(error);
  refresh("/admin/concerts", "/admin");
  return ok("Qeydiyyat silindi");
}

/* ---------- Məzmun: alətlər ---------- */
export async function saveInstrument(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const id = str(f, "id");
  const name = str(f, "name", 100), color = str(f, "color", 7).toUpperCase(), sort = num(f, "sort");
  const e: Record<string, string> = {};
  if (!name) e.name = "Alətin adını yaz."; else if (name.length > 60) e.name = "Ad 60 simvoldan uzun ola bilməz.";
  if (str(f, "short", 200).length > 80) e.short = "80 simvoldan uzun ola bilməz.";
  if (str(f, "for_who", 800).length > 400) e.for_who = "400 simvoldan uzun ola bilməz.";
  if (!/^#[0-9A-F]{6}$/.test(color)) e.color = "HEX formatında yaz: #EEECE8";
  if (sort === null || Number.isNaN(sort)) e.sort = "Sıra rəqəm olmalıdır.";
  if (Object.keys(e).length) return bad(e);
  const row = { name, short: str(f, "short", 80), for_who: str(f, "for_who", 400), color, sort: sort!, is_published: bool(f, "is_published") };
  if (id) {
    const { error } = await sb.from("instruments").update(row).eq("id", id);
    if (error) return dbFail(error);
  } else {
    // ünvan (slug) addan: "Ud" → "ud"; təkrar olarsa → "ud-2"
    const base = slugify(name);
    const { data: same } = await sb.from("instruments").select("slug").like("slug", `${base}%`);
    const taken = new Set((same ?? []).map((r) => r.slug));
    let slug = base, n = 2;
    while (taken.has(slug)) slug = `${base}-${n++}`;
    const { error } = await sb.from("instruments").insert({ ...row, slug });
    if (error) return dbFail(error);
  }
  refresh("/admin/content");
  return ok(id ? `${name} yadda saxlandı` : `${name} əlavə olundu`);
}
export async function deleteInstrument(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const id = str(f, "id");
  const { data: inst } = await sb.from("instruments").select("slug,name").eq("id", id).single();
  if (!inst) return { ok: false, error: "Alət tapılmadı." };
  const { count } = await sb.from("teachers").select("id", { count: "exact", head: true }).eq("instrument_slug", inst.slug);
  if (count) return { ok: false, error: `${inst.name} silinmədi: bu alətə bağlı ${count} müəllim var. Əvvəl müəllimi başqa alətə keçir və ya sil.` };
  // Köhnə müraciətlərdə alətin adı instrument_name sütununda qalır — itmir
  await sb.from("trial_requests").update({ instrument_name: inst.name }).eq("instrument_slug", inst.slug).is("instrument_name", null);
  const { error } = await sb.from("instruments").delete().eq("id", id);
  if (error) return dbFail(error);
  refresh("/admin/content", "/admin/requests");
  return ok(`${inst.name} silindi · köhnə müraciətlərdə adı qalır`);
}

/* ---------- Məzmun: yaş qrupları ---------- */
export async function saveAgeGroup(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const id = str(f, "id");
  const min = num(f, "min_age"), max = num(f, "max_age"), sort = num(f, "sort");
  const e: Record<string, string> = {};
  if (min === null || Number.isNaN(min) || min < 3 || min > 110) e.min_age = "3–110 arasında.";
  if (max !== null && (Number.isNaN(max) || max > 120)) e.max_age = "120-dən böyük ola bilməz.";
  else if (max !== null && min !== null && max < min) e.max_age = "Ən azı “dan” yaşı qədər olmalıdır.";
  if (sort === null || Number.isNaN(sort)) e.sort = "Rəqəm olmalıdır.";
  if (Object.keys(e).length) return bad(e);
  const label = max === null ? `${min}+` : `${min}–${max}`;
  const row = { label, min_age: min!, max_age: max, sort: sort!, is_published: bool(f, "is_published") };
  if (id) {
    // kod (müraciətlərdə saxlanan dəyər) dəyişmir — köhnə müraciətlər öz qrupunda qalır
    const { error } = await sb.from("age_groups").update(row).eq("id", id);
    if (error) return dbFail(error);
  } else {
    const code = max === null ? `${min}+` : `${min}-${max}`;
    const { data: dup } = await sb.from("age_groups").select("id").eq("code", code).maybeSingle();
    if (dup) return bad({ min_age: `${label} qrupu artıq var.` }, `${label} qrupu artıq var.`);
    const { error } = await sb.from("age_groups").insert({ ...row, code });
    if (error) return dbFail(error);
  }
  refresh("/admin/content");
  return ok(id ? `${label} yadda saxlandı` : `${label} əlavə olundu`);
}
export async function deleteAgeGroup(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("age_groups").delete().eq("id", str(f, "id"));
  if (error) return dbFail(error);
  refresh("/admin/content", "/admin/requests");
  return ok("Yaş qrupu silindi · köhnə müraciətlərdə qalır");
}

/* ---------- Məzmun: müəllimlər ---------- */
async function uploadPhoto(sb: Awaited<ReturnType<typeof requireAdmin>>["sb"], file: File) {
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `teachers/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) return { error };
  return { url: sb.storage.from("media").getPublicUrl(path).data.publicUrl };
}
export async function saveTeacher(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const id = str(f, "id");
  const name = str(f, "name", 120), exp = num(f, "experience_years"), sort = num(f, "sort"), slug = str(f, "instrument_slug");
  const file = f.get("photo") as File | null;
  const e: Record<string, string> = {};
  if (!name) e.name = "Ad Soyad yaz."; else if (name.length > 80) e.name = "80 simvoldan uzun ola bilməz.";
  if (!slug) e.instrument_slug = "Aləti seç.";
  else { const { data: ex } = await sb.from("instruments").select("id").eq("slug", slug).maybeSingle(); if (!ex) e.instrument_slug = "Bu alət artıq yoxdur — başqasını seç."; }
  if (exp === null || Number.isNaN(exp) || exp < 0 || exp > 70) e.experience_years = "0–70 arasında rəqəm.";
  if (sort === null || Number.isNaN(sort)) e.sort = "Rəqəm olmalıdır.";
  if (str(f, "bio", 1600).length > 800) e.bio = "Bio 800 simvoldan uzun ola bilməz.";
  if (file && file.size) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) e.photo = "Şəkil JPG, PNG və ya WEBP olmalıdır.";
    else if (file.size > 4 * 1024 * 1024) e.photo = "Şəkil 4 MB-dan kiçik olmalıdır.";
  }
  if (Object.keys(e).length) return bad(e);
  const row: Record<string, unknown> = { name, instrument_slug: slug, experience_years: exp, bio: str(f, "bio", 800), sort, is_published: bool(f, "is_published") };
  if (file && file.size) {
    const up = await uploadPhoto(sb, file);
    if (up.error) return { ok: false, error: "Şəkil yüklənmədi. Yenidən cəhd et.", fields: { photo: "Şəkil yüklənmədi." } };
    row.photo_url = up.url;
  }
  const { error } = id ? await sb.from("teachers").update(row).eq("id", id) : await sb.from("teachers").insert(row);
  if (error) return dbFail(error);
  refresh("/admin/content");
  return ok(id ? `${name} yadda saxlandı` : `${name} əlavə olundu`);
}
export async function deleteTeacher(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("teachers").delete().eq("id", str(f, "id"));
  if (error) return dbFail(error);
  refresh("/admin/content");
  return ok("Müəllim silindi");
}

/* ---------- Məzmun: qiymətlər və əlaqə ---------- */
export async function saveSettings(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const ind = num(f, "individual"), grp = num(f, "group_price"), disc = num(f, "duet_discount");
  const phone = str(f, "phone", 40), wa = digits(str(f, "whatsapp", 30)), map = str(f, "map_url", 500), ig = str(f, "instagram", 80).replace(/^@/, "");
  const e: Record<string, string> = {};
  if (ind === null || Number.isNaN(ind) || ind < 1 || ind > 5000) e.individual = "1–5000 AZN arasında rəqəm.";
  if (grp === null || Number.isNaN(grp) || grp < 1 || grp > 5000) e.group_price = "1–5000 AZN arasında rəqəm.";
  if (disc === null || Number.isNaN(disc) || disc < 0 || disc > 90) e.duet_discount = "0–90 arasında faiz.";
  if (!validPhone(phone)) e.phone = "Telefon düzgün deyil. Nümunə: +994 50 123 45 67";
  if (wa.length < 11 || wa.length > 15) e.whatsapp = "994 ilə başlayan tam nömrə: 994501234567";
  if (ig && !/^[\w.]{1,30}$/.test(ig)) e.instagram = "Yalnız istifadəçi adı: melodiya.baku";
  if (!str(f, "address", 160)) e.address = "Ünvanı yaz.";
  if (map && !validUrl(map)) e.map_url = "https:// ilə başlayan link olmalıdır.";
  if (Object.keys(e).length) return bad(e);
  const { error } = await sb.from("settings").update({ individual: ind, group_price: grp, duet_discount: disc, phone, whatsapp: wa, instagram: ig, address: str(f, "address", 160), map_url: map }).eq("id", 1);
  if (error) return dbFail(error);
  refresh("/admin/content");
  return ok("Yadda saxlandı · saytda kartlar və kalkulyator yeniləndi");
}

/* ---------- Məzmun: rəylər ---------- */
export async function saveReview(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const id = str(f, "id");
  const author = str(f, "author", 120), text = str(f, "text", 1600), age = num(f, "age");
  const e: Record<string, string> = {};
  if (!author) e.author = "Müəllifin adını yaz."; else if (author.length > 80) e.author = "80 simvoldan uzun ola bilməz.";
  if (age !== null && (Number.isNaN(age) || age < 3 || age > 110)) e.age = "3–110 arasında.";
  if (!text) e.text = "Rəyin mətnini yaz."; else if (text.length > 800) e.text = "800 simvoldan uzun ola bilməz.";
  if (Object.keys(e).length) return bad(e);
  const approved = bool(f, "is_approved");
  const row = { author, age: age ?? null, role: str(f, "role") === "parent" ? "parent" : "student", text, is_approved: approved };
  const { error } = id ? await sb.from("reviews").update(row).eq("id", id) : await sb.from("reviews").insert(row);
  if (error) return dbFail(error);
  refresh("/admin/content");
  return ok(approved ? "Rəy əlavə olundu və saytda görünür" : "Rəy əlavə olundu · təsdiqdən sonra saytda görünəcək");
}
export async function setReviewApproval(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const to = str(f, "to") === "1";
  const { error } = await sb.from("reviews").update({ is_approved: to }).eq("id", str(f, "id"));
  if (error) return dbFail(error);
  refresh("/admin/content");
  return ok(to ? "Rəy təsdiqləndi · saytda görünür" : "Rəy saytdan çıxarıldı");
}
export async function deleteReview(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("reviews").delete().eq("id", str(f, "id"));
  if (error) return dbFail(error);
  refresh("/admin/content");
  return ok("Rəy silindi");
}

/* ---------- Mesajlar ---------- */
export async function setMessageRead(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const to = str(f, "to") === "1";
  const { error } = await sb.from("teacher_messages").update({ is_read: to }).eq("id", str(f, "id"));
  if (error) return dbFail(error);
  revalidatePath("/admin/messages"); revalidatePath("/admin");
  return ok(to ? "Oxundu kimi işarələndi" : "Oxunmamış kimi işarələndi");
}
export async function deleteMessage(f: FormData): Promise<Res> {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("teacher_messages").delete().eq("id", str(f, "id"));
  if (error) return dbFail(error);
  revalidatePath("/admin/messages"); revalidatePath("/admin");
  return ok("Mesaj silindi");
}

/* ---------- Hesab ---------- */
export async function changePassword(f: FormData): Promise<Res> {
  const { sb, user } = await requireAdmin();
  const jar = await cookies();
  const isReset = jar.get("mld_pw_reset")?.value === "1"; // yalnız emaildəki bərpa linkindən sonra (10 dəq)
  const old = String(f.get("old_password") ?? ""), p1 = String(f.get("password") ?? ""), p2 = String(f.get("password2") ?? "");
  const e: Record<string, string> = {};
  if (!isReset && !old) e.old_password = "Hazırkı şifrəni yaz.";
  if (p1.length < 10) e.password = "Ən azı 10 simvol olmalıdır.";
  else if (!(/[A-Za-zƏəĞğIıÖöÜüŞşÇç]/.test(p1) && /\d/.test(p1))) e.password = "Zəif şifrə: hərf və rəqəm qarışıq olmalıdır.";
  else if (p1.length > 72) e.password = "72 simvoldan uzun ola bilməz.";
  else if (!isReset && p1 === old) e.password = "Yeni şifrə köhnəsi ilə eyni olmamalıdır.";
  if (!e.password && p1 !== p2) e.password2 = "Şifrələr eyni deyil.";
  if (Object.keys(e).length) return bad(e);

  if (!isReset) {
    // Köhnə şifrəni ayrıca, cookie-siz klientlə yoxlayırıq — əsas sessiyaya toxunmur
    const check = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error: wrong } = await check.auth.signInWithPassword({ email: user.email ?? "", password: old });
    if (wrong) return bad({ old_password: "Hazırkı şifrə yanlışdır." }, "Hazırkı şifrə yanlışdır.");
    await check.auth.signOut({ scope: "local" });
  }
  const { error } = await sb.auth.updateUser({ password: p1 });
  if (error) {
    if (/weak|pwned|leaked/i.test(error.message)) return bad({ password: "Bu şifrə zəifdir və ya sızmış şifrələr siyahısındadır. Başqasını seç." });
    if (/same/i.test(error.message)) return bad({ password: "Yeni şifrə köhnəsi ilə eyni olmamalıdır." });
    return dbFail(error);
  }
  if (isReset) jar.delete("mld_pw_reset");
  return ok("Şifrə dəyişdirildi");
}
export async function signOut() {
  const { sb } = await requireAdmin();
  await sb.auth.signOut();
  redirect("/admin/login?out=1");
}
