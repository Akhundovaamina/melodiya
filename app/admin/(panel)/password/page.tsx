import { requireAdmin } from "@/lib/admin";
import { changePassword } from "../../actions";
import { PageHead, FormActions } from "../kit";

const ERR: Record<string, string> = { short: "Şifrə ən azı 10 simvol olmalıdır.", match: "Şifrələr eyni deyil.", fail: "Şifrə dəyişdirilmədi. Yenidən yoxla." };

export default async function Password({ searchParams }: { searchParams: Promise<{ e?: string; ok?: string; reset?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  return (
    <div className="max-w-[520px]">
      <PageHead label="Hesab" title="Şifrəni dəyiş" />
      {sp.reset && <p className="a-card p-4 mb-4 text-[16px]">Email təsdiqləndi. İndi öz yeni şifrəni təyin et — onu yalnız sən biləcəksən.</p>}
      <form action={changePassword} className="a-card p-6 grid gap-5">
        <label className="a-field"><span className="a-label">Yeni şifrə (min 10 simvol)</span><input name="password" type="password" autoComplete="new-password" required minLength={10} className="a-input" /></label>
        <label className="a-field"><span className="a-label">Yeni şifrə təkrar</span><input name="password2" type="password" autoComplete="new-password" required minLength={10} className="a-input" /></label>
        {sp.e && <p role="alert" className="text-[var(--ember-700)]">{ERR[sp.e] ?? ERR.fail}</p>}
        {sp.ok && <p role="status" className="a-badge a-badge-dark justify-self-start">Şifrə dəyişdirildi</p>}
        <FormActions cancelHref="/admin" />
      </form>
    </div>
  );
}
