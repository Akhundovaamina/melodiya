import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// Emaildəki bərpa linki buraya gəlir: kodu sessiyaya çevirir və yeni şifrə səhifəsinə aparır
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const code = url.searchParams.get("code");
  const nextRaw = url.searchParams.get("next") ?? "/admin/password";
  const next = nextRaw.startsWith("/admin") && !nextRaw.startsWith("//") ? nextRaw : "/admin";
  if (!code) return NextResponse.redirect(new URL("/admin/login?e=link", req.url));
  const sb = await supabaseServer();
  const { error } = await sb.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/admin/login?e=link", req.url));
  const dest = new URL(next, req.url);
  const res = NextResponse.redirect(dest);
  if (next === "/admin/password") {
    dest.searchParams.set("reset", "1");
    // Bərpa linkindən gələn admin 10 dəqiqə ərzində köhnə şifrəni yazmadan yenisini təyin edə bilər
    const r = NextResponse.redirect(dest);
    res.cookies.getAll().forEach((c) => r.cookies.set(c));
    r.cookies.set("mld_pw_reset", "1", { httpOnly: true, secure: true, sameSite: "lax", path: "/admin", maxAge: 600 });
    return r;
  }
  return res;
}
