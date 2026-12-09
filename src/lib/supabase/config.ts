// Bu iki dəyər PUBLIC olmaq üçün nəzərdə tutulub (brauzerə gedir). Qorumanı RLS edir.
// service_role / secret açarı heç vaxt burada və ya client kodunda saxlanmır.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://vjmpfhwfejrmqtctnkjd.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_1N3-3cR0LJ4cgT2y-rNGRw_wMAteFpO";
