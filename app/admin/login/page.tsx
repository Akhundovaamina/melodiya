"use client";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Logo } from "@/components/ui";

const ERR: Record<string, string> = {
  forbidden: "Bu hesabın admin icazəsi yoxdur.",
  link: "Bərpa linki etibarsızdır və ya vaxtı keçib. Yenisini istə.",
};

function LoginForm() {
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(ERR[params.get("e") ?? ""] ?? "");
  const [sent, setSent] = useState(false);
  const [fe, setFe] = useState<{ email?: string; password?: string }>({});
  const out = params.get("out") === "1";
  const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const f: typeof fe = {};
    if (!email.trim()) f.email = "Email yaz."; else if (!emailOk(email)) f.email = "Email düzgün deyil. Nümunə: ad@gmail.com";
    if (!password) f.password = "Şifrəni yaz.";
    setFe(f); setErr("");
    if (f.email || f.password) return;
    setBusy(true);
    try {
      const { error } = await supabaseBrowser().auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        setErr(/invalid/i.test(error.message) ? "Email və ya şifrə yanlışdır. Yenidən yoxla və ya “Şifrəni unutdum”-a bas."
          : /confirm/i.test(error.message) ? "Bu email hələ təsdiqlənməyib."
          : /rate|many/i.test(error.message) ? "Çox cəhd edildi. Bir neçə dəqiqə sonra yenidən yoxla."
          : "Giriş alınmadı. Bir az sonra yenidən cəhd et.");
        setBusy(false); return;
      }
    } catch {
      setErr("Serverə qoşulmaq alınmadı. İnterneti yoxla və yenidən cəhd et."); setBusy(false); return;
    }
    window.location.replace("/admin");
  }

  async function forgot(e: React.FormEvent) {
    e.preventDefault();
    if (!emailOk(email)) { setFe({ email: "Email düzgün deyil. Nümunə: ad@gmail.com" }); return; }
    setFe({});
    setBusy(true); setErr("");
    const redirectTo = `${window.location.origin}/admin/auth/callback?next=/admin/password`;
    let error: { message: string } | null = null;
    try { ({ error } = await supabaseBrowser().auth.resetPasswordForEmail(email.trim(), { redirectTo })); }
    catch { setBusy(false); setErr("Serverə qoşulmaq alınmadı. İnterneti yoxla və yenidən cəhd et."); return; }
    setBusy(false);
    // Hesabın olub-olmadığını açıqlamırıq: hər halda eyni mesaj
    if (error && /rate|limit|seconds/i.test(error.message)) { setErr("Çox tez-tez cəhd edildi. 1 dəqiqə sonra yenidən yoxla."); return; }
    if (error) { setErr("Email göndərilmədi. Bir az sonra yenidən cəhd et."); return; }
    setSent(true);
  }

  return (
    <main className="admin flex items-center justify-center p-6" style={{ background: "var(--graphite)" }}>
      {mode === "login" ? (
        <form onSubmit={login} noValidate className="a-card w-full max-w-[400px] p-8 grid gap-4">
          <div className="grid gap-3"><div className="theme-light"><Logo size={30} /></div><p className="a-label">Admin panel</p><h1 className="a-h1">Giriş</h1></div>
          <label className="a-field"><span className="a-label">Email</span>
            <input className="a-input" name="email" id="lg-email" type="email" autoComplete="username" aria-invalid={!!fe.email} aria-describedby={fe.email ? "lg-email-err" : undefined} value={email} onChange={(e) => setEmail(e.target.value)} />
            {fe.email && <span id="lg-email-err" className="a-err">{fe.email}</span>}</label>
          <label className="a-field"><span className="a-label">Şifrə</span>
            <input className="a-input" name="password" id="lg-password" type="password" autoComplete="current-password" aria-invalid={!!fe.password} aria-describedby={fe.password ? "lg-pw-err" : undefined} value={password} onChange={(e) => setPassword(e.target.value)} />
            {fe.password && <span id="lg-pw-err" className="a-err">{fe.password}</span>}</label>
          {out && !err && <p role="status" className="text-[15px] text-[var(--slate)]">Hesabdan çıxış edildi.</p>}
          {err && <p role="alert" className="text-[15px] text-[var(--ember-700)]">{err}</p>}
          <button className="a-btn mt-2 w-full" disabled={busy}>{busy ? "Yoxlanılır…" : "Daxil ol"}</button>
          <button type="button" className="text-[15px] underline decoration-[var(--stone)] justify-self-start" onClick={() => { setMode("forgot"); setErr(""); }}>Şifrəni unutdum</button>
        </form>
      ) : (
        <form onSubmit={forgot} noValidate className="a-card w-full max-w-[400px] p-8 grid gap-4">
          <div className="grid gap-3"><div className="theme-light"><Logo size={30} /></div><p className="a-label">Admin panel</p><h1 className="a-h1">Şifrəni bərpa et</h1></div>
          {sent ? (
            <p role="status" className="text-[16px]">Əgər bu email admin hesabıdırsa, ona bərpa linki göndərildi. Gmail-i yoxla (Spam qovluğuna da bax). Linkə basanda yeni şifrə təyin etmə səhifəsi açılacaq.</p>
          ) : (
            <>
              <p className="text-[15px] text-[var(--slate)]">Admin email-ini yaz. Ona yeni şifrə təyin etmək üçün link göndəriləcək.</p>
              <label className="a-field"><span className="a-label">Email</span>
                <input className="a-input" type="email" autoComplete="username" aria-invalid={!!fe.email} value={email} onChange={(e) => setEmail(e.target.value)} />
                {fe.email && <span className="a-err">{fe.email}</span>}</label>
              {err && <p role="alert" className="text-[15px] text-[var(--ember-700)]">{err}</p>}
              <button className="a-btn" disabled={busy}>{busy ? "Göndərilir…" : "Bərpa linki göndər"}</button>
            </>
          )}
          <button type="button" className="text-[15px] underline decoration-[var(--stone)] justify-self-start" onClick={() => { setMode("login"); setSent(false); setErr(""); }}>← Girişə qayıt</button>
        </form>
      )}
    </main>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
