import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

/** Hər admin səhifəsində və hər yazma əməliyyatında serverdə yenidən yoxlanır. RLS son müdafiə xəttidir. */
// cache(): bir sorğu daxilində layout + səhifə + action eyni yoxlamanı təkrar etmir (1 dəfə gedir)
export const requireAdmin = cache(async () => {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?e=forbidden");
  return { sb, user };
});

export const STATUS = [
  { v: "new", l: "Yeni" },
  { v: "called", l: "Zəng edildi" },
  { v: "scheduled", l: "Dərs təyin olundu" },
  { v: "enrolled", l: "Qeydiyyatdan keçdi" },
] as const;

/* ---------- Alətlər və yaş qrupları — bazadan (admin "Məzmun"-da idarə olunur) ---------- */
export type InstRow = { id: string; slug: string; name: string; short: string; for_who: string; color: string; sort: number; is_published: boolean };
export type AgeRow = { id: string; code: string; label: string; min_age: number; max_age: number | null; sort: number; is_published: boolean };

export const getCatalog = cache(async (sb: Awaited<ReturnType<typeof supabaseServer>>) => {
  const [{ data: inst, error: e1 }, { data: ages, error: e2 }] = await Promise.all([
    sb.from("instruments").select("*").order("sort"),
    sb.from("age_groups").select("*").order("sort"),
  ]);
  if (e1 || e2) throw new Error("catalog: " + (e1 ?? e2)!.message);
  const instruments = (inst ?? []) as InstRow[];
  const ageGroups = (ages ?? []) as AgeRow[];
  return {
    instruments,
    ageGroups,
    /** Silinmiş alət üçün müraciətdə saxlanan ad (instrument_name) göstərilir */
    instName: (slug: string | null, stored?: string | null) => (slug ? instruments.find((i) => i.slug === slug)?.name ?? stored ?? slug : "Bilmir"),
    instColor: (slug: string | null) => (slug ? instruments.find((i) => i.slug === slug)?.color ?? null : null),
    ageLabel: (code: string) => ageGroups.find((a) => a.code === code)?.label ?? code.replace("-", "–"),
  };
});
/** Köhnə müraciətlərdəki "Həftəsonu" saytdakı forma ilə eyni — "Şənbə" */
export const fmtTime = (s: string | null | undefined) => (s ?? "").replace(/Həftəsonu/g, "Şənbə");
export const FORMAT_NAMES: Record<string, string> = { individual: "Fərdi", group: "Qrup", duet: "Duet" };
