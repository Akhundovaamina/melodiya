import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/lib/supabase/config";

// Yalnız /admin yollarında işləyir. Public sayta toxunmur.
export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const sb = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });

  const isLogin = req.nextUrl.pathname === "/admin/login";
  // Email bərpa linki: kod hələ sessiyaya çevrilməyib, yoxlamasız buraxılır (route özü yoxlayır)
  if (req.nextUrl.pathname === "/admin/auth/callback") {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  const { data: { user } } = await sb.auth.getUser();

  const redirect = (path: string) => {
    const r = NextResponse.redirect(new URL(path, req.url));
    res.cookies.getAll().forEach((c) => r.cookies.set(c));
    r.headers.set("X-Robots-Tag", "noindex, nofollow");
    return r;
  };

  if (!user && !isLogin) return redirect("/admin/login");
  // Admin hüququ hər səhifədə serverdə (requireAdmin) yoxlanır; burada yalnız login səhifəsi üçün —
  // hər keçiddə əlavə sorğu getməsin deyə
  if (user && isLogin) {
    const { data: isAdmin } = await sb.rpc("is_admin");
    if (!isAdmin) {
      await sb.auth.signOut();
      if (!isLogin) return redirect("/admin/login?e=forbidden");
    } else if (isLogin) {
      return redirect("/admin");
    }
  }
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
