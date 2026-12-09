// MOCK DATA — real deyil. Admin panel qurulanda Supabase-ə seed kimi köçəcək.
import type { Instrument, Teacher, Concert, PastConcert, Review, PricingSettings, ContactInfo } from "@/types";

export const instruments: Instrument[] = [
  { id: "i1", slug: "piano", name: "Piano", short: "7+ yaş · fərdi / qrup", for_who: "7+ yaş üçün ən rahat başlanğıc: səs dərhal gözəl çıxır, not oxumağı da asan öyrədir.", color: "#EEECE8", sort: 1, is_published: true },
  { id: "i2", slug: "guitar", name: "Gitara", short: "9+ yaş · fərdi / qrup", for_who: "Sevdiyin mahnını tez çalmaq istəyirsənsə. İlk akkordlar 2–3 dərsdə.", color: "#E8A54B", sort: 2, is_published: true },
  { id: "i3", slug: "tar", name: "Tar", short: "9+ yaş · fərdi", for_who: "Muğamı sevənlər üçün. Alət dərsdə verilir, almağa tələsmə.", color: "#FF5A1F", sort: 3, is_published: true },
  { id: "i4", slug: "kamancha", name: "Kamança", short: "9+ yaş · fərdi", for_who: "Yumşaq, insan səsinə bənzəyən tembr. Kamanı tutmağı ilk dərsdə öyrənirsən.", color: "#A3322A", sort: 4, is_published: true },
  { id: "i5", slug: "violin", name: "Skripka", short: "7+ yaş · fərdi", for_who: "Səbirli və diqqətli olanlar üçün. Uşaqlarda qulaq və duruşu inkişaf etdirir.", color: "#9C6B4A", sort: 5, is_published: true },
  { id: "i6", slug: "nagara", name: "Nağara", short: "7+ yaş · fərdi / qrup", for_who: "Ritm hissi olan, enerjisini səsə çevirmək istəyənlər üçün.", color: "#5E5D59", sort: 6, is_published: true },
  { id: "i7", slug: "vocal", name: "Vokal", short: "7+ yaş · fərdi / qrup", for_who: "Alət lazım deyil. Nəfəs, duruş və öz səsinə inam.", color: "#FF9A62", sort: 7, is_published: true },
];

export const teachers: Teacher[] = [
  { id: "t1", name: "Rauf Məmmədov", instrument_slug: "piano", experience_years: 14, bio: "Uşaqlar və böyüklərlə işləyir. Hər dərsi bir tanış melodiya ilə bitirir.", photo_url: "/teachers/piano.webp", sort: 1, is_published: true },
  { id: "t2", name: "Elvin Quliyev", instrument_slug: "kamancha", experience_years: 12, bio: "Kamança və ansambl. İlk dərsdə kamanı tutmağı və bir sadə xalq mahnısını öyrədir.", photo_url: "/teachers/kamancha.webp", sort: 2, is_published: true },
  { id: "t3", name: "Aysel Hüseynova", instrument_slug: "violin", experience_years: 8, bio: "Skripka. Böyük yaşlı tələbələrlə xüsusilə səbirlidir, duet dərslərinin müəllifidir.", photo_url: "/teachers/violin.webp", sort: 3, is_published: true },
  { id: "t4", name: "Nərmin Əliyeva", instrument_slug: "vocal", experience_years: 9, bio: "Vokal və nəfəs texnikası. Səhnə qorxusunu birlikdə yumşaldırıq.", photo_url: "/teachers/vocal.webp", sort: 4, is_published: true },
  { id: "t5", name: "Tural Həsənov", instrument_slug: "nagara", experience_years: 11, bio: "Nağara və zərb alətləri. Ritmi oyun kimi öyrədir — ilk dərsdən birlikdə çalırıq.", photo_url: "/teachers/nagara.webp", sort: 5, is_published: true },
  { id: "t6", name: "Kamran Əsgərov", instrument_slug: "guitar", experience_years: 10, bio: "Gitara — klassik və müasir. İlk dərsdə üç akkord və sevdiyin mahnının girişi.", photo_url: null, sort: 6, is_published: true },
  { id: "t7", name: "Səbinə Rzayeva", instrument_slug: "tar", experience_years: 13, bio: "Tar və muğam. Mizrabı tutmağı və ilk xalq melodiyasını birinci dərsdə öyrədir.", photo_url: null, sort: 7, is_published: true },
];

export const upcomingConcert: Concert = {
  id: "c1",
  slug: "qis-konserti-2026",
  title: "Qış konserti",
  caption: "Ailələr, ilk səhnəyə çıxanlar və onların müəllimləri bir axşamda. Hər ifa 3–5 dəqiqədir; arada çay və tanışlıq.",
  starts_at: "2026-12-27T18:00:00+04:00",
  venue: "Melodiya səhnəsi, Nizami küç. 45",
  seat_limit: 40,
  registered: 24,
  video_url: "/concert/loop.mp4",
  poster_url: "/concert/poster.webp",
  is_published: true,
  program: [
    { performer: "Nigar", age: 9, instrument_slug: "piano", months_studying: 6 },
    { performer: "Leyla", age: 42, instrument_slug: "tar", months_studying: 8 },
    { performer: "Murad", age: 14, instrument_slug: "guitar", months_studying: 10 },
    { performer: "Zərifə xanım", age: 63, instrument_slug: "vocal", months_studying: 5 },
    { performer: "Ana + bala (duet)", age: null, instrument_slug: "kamancha", months_studying: 7 },
    { performer: "Elvin Quliyev", age: null, instrument_slug: "kamancha", months_studying: null, is_teacher: true },
  ],
};

export const pastConcerts: PastConcert[] = [
  { id: "p1", slug: "payiz-konserti-2026", title: "Payız konserti", date: "2026-10-18", caption: "8 ifaçı · 9 yaşdan 66 yaşa", image: "/concert/autumn.webp" },
  { id: "p2", slug: "yay-axsami-2026", title: "Yay axşamı", date: "2026-06-21", caption: "Açıq havada · 6 ifaçı", image: "/concert/summer.webp" },
];

export const reviews: Review[] = [
  { id: "r1", author: "Günel, Nigarın anası", age: null, role: "parent", text: "Qızım ilk dərsdən sonra evdə piano üçün yer axtarmağa başladı. Mən otaqda idim və heç kim onu tələsdirmədi.", is_approved: true },
  { id: "r2", author: "Leyla", age: 42, role: "student", text: "Qırx yaşında tar götürəcəyimi düşünməzdim. Səkkiz aydan sonra səhnəyə çıxdım və əllərim titrəmədi.", is_approved: true },
  { id: "r3", author: "Fərid, Muradın atası", age: null, role: "parent", text: "Oğlum darıxdırıcı dərsdən qorxurdu. İndi gitara dərsini həftənin ən gözlənilən günü adlandırır.", is_approved: true },
  { id: "r4", author: "Zərifə xanım", age: 63, role: "student", text: "Nəvəmlə duetə yazıldıq. İndi o mənə ritmi öyrədir, mən ona səbri.", is_approved: true },
];

export const pricing: PricingSettings = { individual: 120, group: 70, duet_discount: 30, base_lessons_per_week: 2 };

export const contact: ContactInfo = {
  phone: "+994 12 555 45 45",
  whatsapp: "994125554545",
  instagram: "melodiya.baku",
  address: "Nizami küç. 45, Bakı",
  map_url: "https://maps.google.com/?q=Nizami+k%C3%BC%C3%A7.+45,+Bak%C4%B1",
};
