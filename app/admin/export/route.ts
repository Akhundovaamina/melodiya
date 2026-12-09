import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { INST_NAMES, STATUS, FORMAT_NAMES } from "@/lib/admin";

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
  if (!user || !isAdmin) return new NextResponse("Forbidden", { status: 403 });

  const sp = req.nextUrl.searchParams;
  let q = sb.from("trial_requests").select("*").order("created_at", { ascending: false });
  if (sp.get("instrument")) q = q.eq("instrument_slug", sp.get("instrument")!);
  if (sp.get("age")) q = q.eq("age_group", sp.get("age")!);
  if (sp.get("status")) q = q.eq("status", sp.get("status")!);
  const { data, error } = await q;
  if (error) return new NextResponse(error.message, { status: 500 });

  const head = ["Tarix", "Kimin üçün", "Ad", "Telefon", "Uşağın adı", "Uşağın yaşı", "Yaş qrupu", "Alət", "Format", "Həftədə", "Uyğun vaxt", "Status", "Qeyd"];
  const lines = (data ?? []).map((r) => [
    new Date(r.created_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku" }), r.for_whom === "child" ? "Uşaq" : "Özü", r.name, r.phone,
    r.child_name, r.child_age, r.age_group, r.instrument_slug ? INST_NAMES[r.instrument_slug] : "", FORMAT_NAMES[r.format], r.lessons_per_week,
    r.preferred_time, STATUS.find((s) => s.v === r.status)?.l ?? r.status, r.admin_note,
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
