import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { getCatalog, fmtTime, STATUS, FORMAT_NAMES } from "@/lib/admin";

export const dynamic = "force-dynamic";

const esc = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // Excel formula injection qarşısı
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: NextRequest) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: isAdmin } = user ? await sb.rpc("is_admin") : { data: false };
  if (!user || !isAdmin) return new NextResponse("İcazə yoxdur", { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8" } });

  const sp = req.nextUrl.searchParams;
  let q = sb.from("trial_requests").select("*").order("created_at", { ascending: false });
  const inst = sp.get("instrument");
  if (inst) q = inst === "unsure" ? q.is("instrument_slug", null) : q.eq("instrument_slug", inst);
  const term = (sp.get("q") ?? "").replace(/[%,()*\\]/g, " ").trim().slice(0, 60);
  if (term) q = q.or(`name.ilike.%${term}%,phone.ilike.%${term}%,child_name.ilike.%${term}%`);
  if (sp.get("age")) q = q.eq("age_group", sp.get("age")!);
  if (sp.get("status")) q = q.eq("status", sp.get("status")!);
  const [{ data, error }, cat] = await Promise.all([q, getCatalog(sb)]);
  if (error) return new NextResponse("Məlumatları almaq alınmadı. Yenidən cəhd et.", { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } });

  const head = ["Tarix", "Kimin üçün", "Ad", "Telefon", "Uşağın adı", "Uşağın yaşı", "Yaş qrupu", "Alət", "Format", "Həftədə", "Uyğun vaxt", "Status", "Qeyd"];
  const lines = (data ?? []).map((r) => [
    new Date(r.created_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku" }), r.for_whom === "child" ? "Uşaq" : "Özü", r.name, r.phone,
    r.child_name, r.child_age, cat.ageLabel(r.age_group), r.instrument_slug ? cat.instName(r.instrument_slug, r.instrument_name) : "", FORMAT_NAMES[r.format], r.lessons_per_week,
    fmtTime(r.preferred_time), STATUS.find((s) => s.v === r.status)?.l ?? r.status, r.admin_note,
  ].map(esc).join(","));
  const csv = "﻿" + [head.map(esc).join(","), ...lines].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="muracietler-${new Date().toISOString().slice(0, 10)}.csv"`,
      "X-Robots-Tag": "noindex",
      "Cache-Control": "no-store",
    },
  });
}
