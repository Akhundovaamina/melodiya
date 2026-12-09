import "server-only";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

/** Hər admin səhifəsində və hər yazma əməliyyatında serverdə yenidən yoxlanır. RLS son müdafiə xəttidir. */
export async function requireAdmin() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?e=forbidden");
  return { sb, user };
}

export const STATUS = [
  { v: "new", l: "Yeni" },
  { v: "called", l: "Zəng edildi" },
  { v: "scheduled", l: "Dərs təyin olundu" },
  { v: "enrolled", l: "Qeydiyyatdan keçdi" },
] as const;

export const INST_NAMES: Record<string, string> = {
  piano: "Piano", guitar: "Gitara", tar: "Tar", kamancha: "Kamança", violin: "Skripka", nagara: "Nağara", vocal: "Vokal",
};
export const AGE_GROUPS = ["7-12", "13-17", "18-59", "60+"] as const;
export const FORMAT_NAMES: Record<string, string> = { individual: "Fərdi", group: "Qrup", duet: "Duet" };
