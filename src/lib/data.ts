// DATA LAYER (server) — public səhifə yalnız bu funksiyaları çağırır.
// Mənbə: Supabase (RLS: ziyarətçi yalnız dərc olunmuş məzmunu oxuyur).
import "server-only";
import { supabasePublic } from "@/lib/supabase/server";
import * as mock from "@/data/mock";
import { withSlugs } from "@/lib/slug";
import type { AgeGroupItem,
  Instrument, Teacher, Concert, PastConcert, Review, PricingSettings, ContactInfo, InstrumentSlug, ConcertTrack,
} from "@/types";

// Bulud build mühitindən Supabase-ə şəbəkə bağlı ola bilər: yalnız BUILD zamanı mock-a düşür.
// Production-da (Vercel) xəta olarsa ISR köhnə səhifəni saxlayır.
// Konsertə ayrıca video əlavə olunmayıbsa, saytda standart video və poster göstərilir
const DEFAULT_VIDEO = "/concert/loop.mp4";
const DEFAULT_POSTER = "/concert/poster.webp";

const IS_BUILD = process.env.NEXT_PHASE === "phase-production-build";
async function safe<T>(fn: () => Promise<T>, fallback: () => T, label: string): Promise<T> {
  try { return await fn(); } catch (e) {
    if (IS_BUILD) { console.warn(`[data] ${label}: build zamanı mock istifadə olundu`); return fallback(); }
    throw e;
  }
}

export async function getInstruments(): Promise<Instrument[]> {
  return safe(async () => {
    const { data, error } = await supabasePublic().from("instruments").select("*").eq("is_published", true).order("sort");
    if (error) throw error;
    return (data ?? []).map((r) => ({ id: r.id, slug: r.slug as InstrumentSlug, name: r.name, short: r.short, for_who: r.for_who, color: r.color, sort: r.sort, is_published: r.is_published }));
  }, () => mock.instruments, "instruments");
}

export const DEFAULT_AGE_GROUPS: AgeGroupItem[] = [
  { code: "7-12", label: "7–12", min_age: 7, max_age: 12, sort: 1 },
  { code: "13-17", label: "13–17", min_age: 13, max_age: 17, sort: 2 },
  { code: "18-59", label: "18–59", min_age: 18, max_age: 59, sort: 3 },
  { code: "60+", label: "60+", min_age: 60, max_age: null, sort: 4 },
];
/** Yaş qrupları — admindəki "Məzmun → Yaş qrupları" siyahısından */
export async function getAgeGroups(): Promise<AgeGroupItem[]> {
  return safe(async () => {
    const { data, error } = await supabasePublic().from("age_groups").select("code,label,min_age,max_age,sort").eq("is_published", true).order("sort");
    if (error) throw error;
    return (data ?? []) as AgeGroupItem[];
  }, () => DEFAULT_AGE_GROUPS, "age groups");
}

export async function getTeachers(): Promise<Teacher[]> {
  return safe(async () => {
    const { data, error } = await supabasePublic().from("teachers").select("*").eq("is_published", true).order("sort");
    if (error) throw error;
    return (data ?? []).map((r) => ({ id: r.id, name: r.name, instrument_slug: r.instrument_slug as InstrumentSlug, experience_years: r.experience_years, bio: r.bio, photo_url: r.photo_url, sort: r.sort, is_published: r.is_published }));
  }, () => mock.teachers, "teachers");
}

type ConcertRow = { id: string; title: string; starts_at: string; venue: string; seat_limit: number; caption: string | null; program: ConcertTrack[] | null; video_url: string | null; poster_url: string | null; is_published: boolean };

/** Bütün dərc olunmuş konsertlər + səhifə ünvanı (slug). Gizli konsertləri RLS qaytarmır. */
async function getPublishedConcerts() {
  const { data, error } = await supabasePublic().from("concerts").select("*").eq("is_published", true).order("starts_at");
  if (error) throw error;
  return withSlugs((data ?? []) as ConcertRow[]);
}

async function toConcert(c: ConcertRow & { slug: string }): Promise<Concert> {
  // Qalan yer: admin paneldəki ilə eyni mənbə — limit − qonaq siyahısındakı nəfər cəmi (gözləmə siyahısı daxil deyil)
  const { data: taken, error } = await supabasePublic().rpc("concert_seats_taken", { p_concert: c.id });
  if (error) throw error;
  return {
    id: c.id, slug: c.slug, title: c.title, caption: c.caption ?? "", starts_at: c.starts_at, venue: c.venue, seat_limit: c.seat_limit,
    registered: Number(taken ?? 0), program: (c.program ?? []) as ConcertTrack[],
    video_url: c.video_url || DEFAULT_VIDEO, poster_url: c.poster_url || DEFAULT_POSTER, is_published: c.is_published,
  };
}

export async function getUpcomingConcert(): Promise<Concert | null> {
  return safe(async () => {
    const now = new Date().toISOString();
    const c = (await getPublishedConcerts()).find((r) => r.starts_at > now);
    return c ? toConcert(c) : null;
  }, () => mock.upcomingConcert, "concert");
}

export async function getPastConcerts(): Promise<PastConcert[]> {
  return safe(async () => {
    const now = new Date().toISOString();
    return (await getPublishedConcerts()).filter((r) => r.starts_at < now).reverse().slice(0, 4)
      .map((r) => ({ id: r.id, slug: r.slug, title: r.title, date: String(r.starts_at).slice(0, 10), caption: r.caption ?? "", image: r.poster_url }));
  }, () => mock.pastConcerts, "past concerts");
}

/** Konsert səhifəsi: tapılmasa və ya gizlidirsə null → 404 */
export async function getConcertBySlug(slug: string): Promise<{ concert: Concert; past: boolean; poster: string | null } | null> {
  return safe(async () => {
    const c = (await getPublishedConcerts()).find((r) => r.slug === slug);
    if (!c) return null;
    return { concert: await toConcert(c), past: c.starts_at < new Date().toISOString(), poster: c.poster_url };
  }, () => {
    if (slug === mock.upcomingConcert.slug) return { concert: mock.upcomingConcert, past: false, poster: mock.upcomingConcert.poster_url };
    const p = mock.pastConcerts.find((q) => q.slug === slug);
    return p ? { concert: { ...mock.upcomingConcert, id: p.id, slug: p.slug, title: p.title, caption: p.caption, starts_at: `${p.date}T18:00:00+04:00` }, past: true, poster: p.image } : null;
  }, "concert page");
}

export async function getReviews(): Promise<Review[]> {
  return safe(async () => {
    const { data, error } = await supabasePublic().from("reviews").select("*").eq("is_approved", true).order("created_at");
    if (error) throw error;
    return (data ?? []) as Review[];
  }, () => mock.reviews, "reviews");
}

type SettingsRow = { individual: number; group_price: number; duet_discount: number; base_lessons_per_week: number; phone: string; whatsapp: string; instagram: string; address: string; map_url: string };
async function getSettings(): Promise<SettingsRow> {
  const { data, error } = await supabasePublic().from("settings").select("*").eq("id", 1).single();
  if (error) throw error;
  return data as SettingsRow;
}

export async function getPricing(): Promise<PricingSettings> {
  return safe(async () => {
    const s = await getSettings();
    return { individual: s.individual, group: s.group_price, duet_discount: s.duet_discount, base_lessons_per_week: s.base_lessons_per_week };
  }, () => mock.pricing, "pricing");
}

export async function getContact(): Promise<ContactInfo> {
  return safe(async () => {
    const s = await getSettings();
    return { phone: s.phone, whatsapp: s.whatsapp, instagram: s.instagram, address: s.address, map_url: s.map_url };
  }, () => mock.contact, "contact");
}
