"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";

const str = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);
const int = (f: FormData, k: string, d = 0) => { const n = parseInt(String(f.get(k) ?? ""), 10); return Number.isFinite(n) ? n : d; };
const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
function refresh(...paths: string[]) { revalidatePath("/"); paths.forEach((p) => revalidatePath(p)); }
function fail(msg: string): never { throw new Error(msg); }

/* ---------- Müraciətlər ---------- */
export async function setRequestStatus(f: FormData) {
  const { sb } = await requireAdmin();
  // Yalnız göndərilən sahələr dəyişir (status seçimi qeydi silmir və əksinə)
  const patch: Record<string, string | null> = {};
  if (f.has("status")) {
    const status = str(f, "status");
    if (!["new", "called", "scheduled", "enrolled"].includes(status)) fail("Yanlış status");
    patch.status = status;
  }
  if (f.has("admin_note")) patch.admin_note = str(f, "admin_note", 1000) || null;
  const { error } = await sb.from("trial_requests").update(patch).eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/requests", "/admin");
}
export async function deleteRequest(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("trial_requests").delete().eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/requests", "/admin");
}

/* ---------- Konsertlər ---------- */
export async function saveConcert(f: FormData) {
  const { sb } = await requireAdmin();
  const id = str(f, "id");
  const performers = f.getAll("p_performer").map(String);
  const program = performers.map((p, i) => ({
    performer: p.trim().slice(0, 80),
    age: parseInt(String(f.getAll("p_age")[i] ?? ""), 10) || null,
    instrument_slug: String(f.getAll("p_instrument")[i] ?? "piano"),
    months_studying: parseInt(String(f.getAll("p_months")[i] ?? ""), 10) || null,
    is_teacher: String(f.getAll("p_teacher")[i] ?? "") === "1",
  })).filter((r) => r.performer);
  const date = str(f, "date"), time = str(f, "time") || "18:00";
  if (!date) fail("Tarix boşdur");
  const row = {
    title: str(f, "title", 120) || fail("Ad boşdur"),
    starts_at: new Date(`${date}T${time}:00+04:00`).toISOString(),
    venue: str(f, "venue", 160),
    seat_limit: Math.max(0, int(f, "seat_limit", 40)),
    caption: str(f, "caption", 200),
    video_url: str(f, "video_url", 500) || null,
    is_published: bool(f, "is_published"),
    program,
  };
  const q = id ? sb.from("concerts").update(row).eq("id", id) : sb.from("concerts").insert(row);
  const { error } = await q;
  if (error) fail(error.message);
  refresh("/admin/concerts", "/admin");
  redirect("/admin/concerts");
}
export async function deleteConcert(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("concerts").delete().eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/concerts", "/admin");
  redirect("/admin/concerts");
}
export async function setConcertLimit(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("concerts").update({ seat_limit: Math.max(0, int(f, "seat_limit", 0)) }).eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/concerts", "/admin");
}
export async function toggleConcertPublished(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("concerts").update({ is_published: str(f, "to") === "1" }).eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/concerts");
}
export async function moveRegistration(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("concert_registrations").update({ waitlist: str(f, "to") === "wait" }).eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/concerts", "/admin");
}
export async function deleteRegistration(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("concert_registrations").delete().eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/concerts", "/admin");
}

/* ---------- Məzmun: alətlər ---------- */
export async function saveInstrument(f: FormData) {
  const { sb } = await requireAdmin();
  const color = str(f, "color", 7);
  const { error } = await sb.from("instruments").update({
    name: str(f, "name", 60) || fail("Ad boşdur"),
    short: str(f, "short", 80),
    for_who: str(f, "for_who", 400),
    color: /^#[0-9A-Fa-f]{6}$/.test(color) ? color : "#FF5A1F",
    sort: int(f, "sort", 0),
    is_published: bool(f, "is_published"),
  }).eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/content");
}

/* ---------- Məzmun: müəllimlər ---------- */
async function uploadPhoto(sb: Awaited<ReturnType<typeof requireAdmin>>["sb"], file: File | null) {
  if (!file || !file.size) return null;
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) fail("Şəkil JPG, PNG və ya WEBP olmalıdır");
  if (file.size > 4 * 1024 * 1024) fail("Şəkil 4 MB-dan kiçik olmalıdır");
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `teachers/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) fail(error.message);
  return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}
export async function saveTeacher(f: FormData) {
  const { sb } = await requireAdmin();
  const id = str(f, "id");
  const photo = await uploadPhoto(sb, f.get("photo") as File | null);
  const row: Record<string, unknown> = {
    name: str(f, "name", 80) || fail("Ad boşdur"),
    instrument_slug: str(f, "instrument_slug"),
    experience_years: Math.max(0, int(f, "experience_years", 0)),
    bio: str(f, "bio", 800),
    sort: int(f, "sort", 0),
    is_published: bool(f, "is_published"),
  };
  if (photo) row.photo_url = photo;
  const q = id ? sb.from("teachers").update(row).eq("id", id) : sb.from("teachers").insert(row);
  const { error } = await q;
  if (error) fail(error.message);
  refresh("/admin/content");
}
export async function deleteTeacher(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("teachers").delete().eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/content");
}

/* ---------- Məzmun: qiymətlər və əlaqə ---------- */
export async function saveSettings(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("settings").update({
    individual: Math.max(0, int(f, "individual", 120)),
    group_price: Math.max(0, int(f, "group_price", 70)),
    duet_discount: Math.min(90, Math.max(0, int(f, "duet_discount", 30))),
    phone: str(f, "phone", 40),
    whatsapp: str(f, "whatsapp", 20).replace(/\D/g, ""),
    instagram: str(f, "instagram", 60).replace(/^@/, ""),
    address: str(f, "address", 160),
    map_url: str(f, "map_url", 500),
  }).eq("id", 1);
  if (error) fail(error.message);
  refresh("/admin/content");
}

/* ---------- Məzmun: rəylər ---------- */
export async function saveReview(f: FormData) {
  const { sb } = await requireAdmin();
  const id = str(f, "id");
  const age = int(f, "age", 0);
  const row = {
    author: str(f, "author", 80) || fail("Müəllif boşdur"),
    age: age > 0 ? age : null,
    role: str(f, "role") === "parent" ? "parent" : "student",
    text: str(f, "text", 800) || fail("Mətn boşdur"),
    is_approved: bool(f, "is_approved"),
  };
  const q = id ? sb.from("reviews").update(row).eq("id", id) : sb.from("reviews").insert(row);
  const { error } = await q;
  if (error) fail(error.message);
  refresh("/admin/content");
}
export async function setReviewApproval(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("reviews").update({ is_approved: str(f, "to") === "1" }).eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/content");
}
export async function deleteReview(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("reviews").delete().eq("id", str(f, "id"));
  if (error) fail(error.message);
  refresh("/admin/content");
}

/* ---------- Mesajlar ---------- */
export async function setMessageRead(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("teacher_messages").update({ is_read: str(f, "to") === "1" }).eq("id", str(f, "id"));
  if (error) fail(error.message);
  revalidatePath("/admin/messages"); revalidatePath("/admin");
}
export async function deleteMessage(f: FormData) {
  const { sb } = await requireAdmin();
  const { error } = await sb.from("teacher_messages").delete().eq("id", str(f, "id"));
  if (error) fail(error.message);
  revalidatePath("/admin/messages"); revalidatePath("/admin");
}

/* ---------- Hesab ---------- */
export async function changePassword(f: FormData) {
  const { sb } = await requireAdmin();
  const p1 = str(f, "password", 200), p2 = str(f, "password2", 200);
  if (p1.length < 10) redirect("/admin/password?e=short");
  if (p1 !== p2) redirect("/admin/password?e=match");
  const { error } = await sb.auth.updateUser({ password: p1 });
  if (error) redirect("/admin/password?e=fail");
  redirect("/admin/password?ok=1");
}
export async function signOut() {
  const { sb } = await requireAdmin();
  await sb.auth.signOut();
  redirect("/admin/login");
}
