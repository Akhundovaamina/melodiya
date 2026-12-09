import { requireAdmin } from "@/lib/admin";
import { changePassword } from "../../actions";

const ERR: Record<string, string> = { short: "Şifrə ən azı 10 simvol olmalıdır.", match: "Şifrələr eyni deyil.", fail: "Şifrə dəyişdirilmədi. Yenidən yoxla." };

export default async function Password({ searchParams }: { searchParams: Promise<{ e?: string; ok?: string; reset?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  return (
    <div className="grid gap-6 max-w-[480px]">
      <div><p className="a-label">Hesab</p><h1 className="mt-1">Şifrəni dəyiş</h1></div>
      {sp.reset && <p className="a-card p-4 text-[16px]">Email təsdiqləndi. İndi öz yeni şifrəni təyin et — onu yalnız sən biləcəksən.</p>}
      <form action={changePassword} className="a-card p-6 grid gap-4">
        <label className="grid gap-1"><span className="a-label">Yeni şifrə (min 10 simvol)</span><input name="password" type="password" autoComplete="new-password" required minLength={10} className="a-input" /></label>
        <label className="grid gap-1"><span className="a-label">Yeni şifrə təkrar</span><input name="password2" type="password" autoComplete="new-password" required minLength={10} className="a-input" /></label>
        {sp.e && <p role="alert" className="text-[var(--ember-900)]">{ERR[sp.e] ?? ERR.fail}</p>}
        {sp.ok && <p role="status">Şifrə dəyişdirildi.</p>}
        <div><button className="a-btn">Yadda saxla</button></div>
      </form>
    </div>
  );
}
