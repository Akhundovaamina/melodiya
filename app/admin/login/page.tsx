"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

function LoginForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(params.get("e") === "forbidden" ? "Bu hesabın admin icazəsi yoxdur." : "");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: email.trim(), password });
    if (error) { setErr("Email və ya şifrə yanlışdır."); setBusy(false); return; }
    window.location.href = "/admin";
  }

  return (
    <main className="admin flex items-center justify-center p-6">
      <form onSubmit={submit} className="a-card w-full max-w-[400px] p-8 grid gap-4">
        <div>
          <p className="a-label">Melodiya · Admin</p>
          <h1 className="mt-2">Giriş</h1>
        </div>
        <label className="grid gap-1.5">
          <span className="a-label">Email</span>
          <input className="a-input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="grid gap-1.5">
          <span className="a-label">Şifrə</span>
          <input className="a-input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {err && <p role="alert" className="text-[15px] text-[var(--ember-900)]">{err}</p>}
        <button className="a-btn mt-2" disabled={busy}>{busy ? "Yoxlanılır…" : "Daxil ol"}</button>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
