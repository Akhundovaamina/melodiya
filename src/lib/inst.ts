// Alət mətnləri: AZ — admindən; EN/RU — tərcümə faylından. Admindən yeni əlavə olunan alətin
// tərcüməsi yoxdursa, admindəki ad/təsvir göstərilir (sayt sınmır).
import type { Dict } from "@/i18n/az";
import { isKnown } from "@/types";

type InstLike = { slug: string; name?: string; short?: string; for_who?: string };
export function instText(t: Dict, lang: string, i: InstLike) {
  const tr = isKnown(i.slug) ? t.instrumentText[i.slug] : null;
  if (lang === "az" || !tr) return { name: i.name ?? tr?.name ?? i.slug, short: i.short ?? tr?.short ?? "", forWho: i.for_who ?? tr?.forWho ?? "", parts: tr?.parts ?? [] };
  return tr;
}
export const instNameOf = (t: Dict, lang: string, slug: string, list: { slug: string; name: string }[]) =>
  instText(t, lang, list.find((x) => x.slug === slug) ?? { slug }).name;
