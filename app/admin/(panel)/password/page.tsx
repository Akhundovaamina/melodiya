import { cookies } from "next/headers";
import { requireAdmin } from "@/lib/admin";
import { changePassword } from "../../actions";
import { AForm, Field, FormActions, PasswordFields } from "../form";
import { PageHead } from "../kit";

export default async function Password() {
  const { user } = await requireAdmin();
  const isReset = (await cookies()).get("mld_pw_reset")?.value === "1";
  return (
    <div className="max-w-[520px]">
      <PageHead label="Hesab" title="Şifrəni dəyiş" sub={<span className="a-mono text-[14px]">{user.email}</span>} />
      {isReset && <p className="a-card p-4 mb-4 text-[16px]">Email təsdiqləndi. İndi öz yeni şifrəni təyin et — onu yalnız sən biləcəksən.</p>}
      <AForm action={changePassword} reset success="Şifrə dəyişdirildi. Növbəti girişdə yeni şifrəni istifadə et." className="a-card p-6 grid gap-5">
        <input type="text" name="username" autoComplete="username" defaultValue={user.email ?? ""} hidden readOnly />
        {!isReset && (
          <Field name="old_password" label="Hazırkı şifrə">
            <input name="old_password" type="password" autoComplete="current-password" className="a-input" />
          </Field>
        )}
        <PasswordFields />
        <FormActions cancelHref="/admin" />
      </AForm>
    </div>
  );
}
