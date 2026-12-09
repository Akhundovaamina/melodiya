// Tarix formatı — Bakı vaxtı ilə, brauzerin locale dəstəyindən asılı deyil
const TZ_OFFSET_MIN = 4 * 60; // Asia/Baku, UTC+4 (yay vaxtı yoxdur)

export function bakuParts(iso: string) {
  const d = new Date(new Date(iso).getTime() + TZ_OFFSET_MIN * 60000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), day: d.getUTCDate(), hh: d.getUTCHours(), mm: d.getUTCMinutes() };
}

export function fmtDate(iso: string, months: string[], lang: string, withTime = false, withYear = false) {
  const p = bakuParts(iso);
  const time = `${String(p.hh).padStart(2, "0")}:${String(p.mm).padStart(2, "0")}`;
  const date = lang === "en" ? `${months[p.m]} ${p.day}` : `${p.day} ${months[p.m]}`;
  return `${date}${withYear ? ` ${p.y}` : ""}${withTime ? ` · ${time}` : ""}`;
}
