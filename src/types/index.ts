// Bu tiplər gələcək Supabase cədvəllərinə uyğundur.
/** Rəsmi, səsi və tərcüməsi hazır olan alətlər */
export type KnownSlug = "piano" | "guitar" | "tar" | "kamancha" | "violin" | "nagara" | "vocal";
/** Admindən yeni alət də əlavə oluna bilər */
export type InstrumentSlug = KnownSlug | (string & {});
export const KNOWN_SLUGS: KnownSlug[] = ["piano", "guitar", "tar", "kamancha", "violin", "nagara", "vocal"];
export const isKnown = (s: string): s is KnownSlug => (KNOWN_SLUGS as string[]).includes(s);

export interface Instrument {
  id: string;
  slug: InstrumentSlug;
  name: string;        // AZ (admindən bir dildə)
  short: string;       // "7+ yaş · fərdi / qrup"
  for_who: string;
  color: string;       // admində müraciəti tanımaq üçün nöqtə rəngi
  sort: number;
  is_published: boolean;
}

export interface Teacher {
  id: string;
  name: string;
  instrument_slug: InstrumentSlug;
  experience_years: number;
  bio: string;
  photo_url: string | null;
  sort: number;
  is_published: boolean;
}

export interface ConcertTrack {
  performer: string;
  age: number | null;
  instrument_slug: InstrumentSlug;
  months_studying: number | null;
  is_teacher?: boolean;
}

export interface Concert {
  id: string;
  slug: string;
  title: string;
  caption: string;
  starts_at: string;   // ISO
  venue: string;
  seat_limit: number;
  registered: number;  // concert_registrations-dan hesablanır
  program: ConcertTrack[];
  video_url: string | null;
  poster_url: string | null;
  is_published: boolean;
}

export interface PastConcert {
  id: string;
  slug: string;
  title: string;
  date: string;
  caption: string;
  image: string | null;
}

export interface Review {
  id: string;
  author: string;
  age: number | null;
  role: "parent" | "student";
  text: string;
  is_approved: boolean;
}

export interface PricingSettings {
  individual: number;  // AZN/ay, həftədə 2 dərs
  group: number;
  duet_discount: number; // faiz
  base_lessons_per_week: number;
}

export interface ContactInfo {
  phone: string;
  whatsapp: string;
  instagram: string;
  address: string;
  map_url: string;
}

export type TrialFormat = "individual" | "group" | "duet";
export type AgeGroup = string; // age_groups.code — admindən idarə olunur
export interface AgeGroupItem { code: string; label: string; min_age: number; max_age: number | null; sort: number }

export interface TrialRequestInput {
  for_whom: "self" | "child";
  name: string;
  phone: string;
  child_name?: string;
  child_age?: number;
  age_group: AgeGroup;
  instrument_slug: InstrumentSlug | "";
  preferred_time: string;
  format?: TrialFormat;
  lessons_per_week?: number;
  consent: boolean;
}

export interface ConcertRegistrationInput {
  concert_id: string;
  name: string;
  phone: string;
  seats: number;
  waitlist: boolean;
}

export interface TeacherMessageInput {
  teacher_id: string;
  name: string;
  phone: string;
  message: string;
}
