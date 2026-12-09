import { requireAdmin, INST_NAMES } from "@/lib/admin";
import { setMessageRead, deleteMessage } from "../../actions";
import { ConfirmButton } from "../ui";

export default async function Messages() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("teacher_messages").select("*, teachers(name, instrument_slug)").order("created_at", { ascending: false });
  return (
    <div className="grid gap-6 max-w-[900px]">
      <div><p className="a-label">"Müəllimə yaz"</p><h1 className="mt-1">Mesajlar</h1></div>
      {(data ?? []).map((m) => {
        const t = m.teachers as { name: string; instrument_slug: string } | null;
        return (
          <article key={m.id} className="a-card p-5 grid gap-3" style={{ borderColor: m.is_read ? undefined : "var(--ember-500)" }}>
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <p className="flex items-center gap-2 flex-wrap">{!m.is_read && <span className="a-pill" style={{ borderColor: "var(--ember-500)" }}>Yeni</span>}<b>{m.name}</b> · <a href={`tel:${String(m.phone).replace(/\s/g, "")}`} className="underline decoration-[var(--stone)]">{m.phone}</a></p>
                <p className="text-[14px] text-[var(--slate)] mt-1">{t ? <>Müəllim: {t.name} ({INST_NAMES[t.instrument_slug]})</> : "Müəllim silinib"} · {new Date(m.created_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku" })}</p>
              </div>
              <div className="flex gap-2">
                <form action={setMessageRead}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="to" value={m.is_read ? "0" : "1"} /><button className="a-btn-ghost">{m.is_read ? "Oxunmamış et" : "Oxundu"}</button></form>
                <ConfirmButton action={deleteMessage} id={m.id} label="Sil" confirm="Mesaj silinsin?" />
              </div>
            </div>
            <p className="text-[16px] whitespace-pre-wrap">{m.message}</p>
          </article>
        );
      })}
      {!data?.length && <p className="text-[var(--slate)]">Mesaj yoxdur.</p>}
    </div>
  );
}
