// DATA LAYER (server) — public səhifə yalnız bu funksiyaları çağırır.
// Mənbə: Supabase (RLS: ziyarətçi yalnız dərc olunmuş məzmunu oxuyur).
import "server-only";
import { supabasePublic } from "@/lib/supabase/server";
import * as mock from "@/data/mock";
import type {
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

export async function getTeachers(): Promise<Teacher[]> {
  return safe(async () => {
    const { data, error } = await supabasePublic().from("teachers").select("*").eq("is_published", true).order("sort");
    if (error) throw error;
    return (data ?? []).map((r) => ({ id: r.id, name: r.name, instrument_slug: r.instrument_slug as InstrumentSlug, experience_years: r.experience_years, bio: r.bio, photo_url: r.photo_url, sort: r.sort, is_published: r.is_published }));
  }, () => mock.teachers, "teachers");
}

export async function getUpcomingConcert(): Promise<Concert | null> {
  return safe(async () => {
    const sb = supabasePublic();
    const { data, error } = await sb.from("concerts").select("*").eq("is_published", true).gt("starts_at", new Date().toISOString()).order("starts_at").limit(1);
    if (error) throw error;
    const c = data?.[0];
    if (!c) return null;
    const { data: taken, error: e2 } = await sb.rpc("concert_seats_taken", { p_concert: c.id });
    if (e2) throw e2;
    return {
      id: c.id, title: c.title, starts_at: c.starts_at, venue: c.venue, seat_limit: c.seat_limit,
      registered: Number(taken ?? 0), program: (c.program ?? []) as ConcertTrack[], video_url: c.video_url || DEFAULT_VIDEO, poster_url: c.poster_url || DEFAULT_POSTER, is_published: c.is_published,
    };
  }, () => mock.upcomingConcert, "concert");
}

export async function getPastConcerts(): Promise<PastConcert[]> {
  return safe(async () => {
    const { data, error } = await supabasePublic().from("concerts").select("id,title,starts_at,caption,poster_url").eq("is_published", true).lt("starts_at", new Date().toISOString()).order("starts_at", { ascending: false }).limit(4);
    if (error) throw error;
    return (data ?? []).map((r) => ({ id: r.id, title: r.title, date: String(r.starts_at).slice(0, 10), caption: r.caption, image: r.poster_url }));
  }, () => mock.pastConcerts, "past concerts");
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
