// Konsert səhifəsinin ünvanı: "Qış konserti" (2026) → "qis-konserti-2026"
const MAP: Record<string, string> = { ə: "e", ı: "i", i̇: "i", ö: "o", ü: "u", ş: "s", ç: "c", ğ: "g", й: "y" };
export function slugify(s: string) {
  return s.toLocaleLowerCase("az").normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[əıöüşçğ]/g, (c) => MAP[c] ?? c)
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "konsert";
}
/** Eyni ad və il təkrarlanarsa: -2, -3 … (tarixə görə sıra) */
export function withSlugs<T extends { id: string; title: string; starts_at: string }>(rows: T[]): (T & { slug: string })[] {
  const sorted = [...rows].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const used = new Map<string, number>();
  const byId = new Map<string, string>();
  for (const r of sorted) {
    const base = `${slugify(r.title)}-${new Date(new Date(r.starts_at).getTime() + 4 * 3600e3).getUTCFullYear()}`;
    const n = (used.get(base) ?? 0) + 1;
    used.set(base, n);
    byId.set(r.id, n === 1 ? base : `${base}-${n}`);
  }
  return rows.map((r) => ({ ...r, slug: byId.get(r.id)! }));
}
export const concertHref = (slug: string) => `/konsertler/${slug}`;
