import { requireAdmin, INST_NAMES } from "@/lib/admin";
import { setMessageRead, deleteMessage } from "../../actions";
import { RowMenu, MenuAction, ConfirmButton } from "../ui";
import { PageHead, Empty, instDot } from "../kit";

export default async function Messages() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("teacher_messages").select("*, teachers(name, instrument_slug)").order("created_at", { ascending: false });
  return (
    <div className="grid gap-4 max-w-[900px]">
      <PageHead label="“Müəllimə yaz”" title="Mesajlar" sub={`${(data ?? []).filter((m) => !m.is_read).length} oxunmamış`} />
      {(data ?? []).map((m) => {
        const t = m.teachers as { name: string; instrument_slug: string } | null;
        return (
          <article key={m.id} className="a-card p-5 grid gap-3 relative overflow-hidden">
            {!m.is_read && <span aria-hidden className="absolute left-0 top-0 bottom-0 w-[3px] bg-[var(--ember-500)]" />}
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <p className="flex items-center gap-2 flex-wrap">{!m.is_read && <span className="a-badge a-badge-ember">Yeni</span>}<b>{m.name}</b> <a href={`tel:${String(m.phone).replace(/\s/g, "")}`} className="a-mono hover:text-[var(--ember-700)]">{m.phone}</a></p>
                <p className="text-[14px] text-[var(--slate)] mt-1 flex items-center gap-2 flex-wrap">{t ? <><span className="a-dot" style={instDot(t.instrument_slug)} />{t.name} · {INST_NAMES[t.instrument_slug]}</> : "Müəllim silinib"} <span className="a-mono text-[12px]">· {new Date(m.created_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span></p>
              </div>
              <div className="flex items-center gap-2">
                {!m.is_read && <form action={setMessageRead}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="to" value="1" /><button className="a-btn-2 a-btn-sm">Oxundu</button></form>}
                <RowMenu>
                  {m.is_read && <MenuAction action={setMessageRead} fields={{ id: m.id, to: "0" }}>Oxunmamış et</MenuAction>}
                  <a href={`tel:${String(m.phone).replace(/\s/g, "")}`} className="a-menu-item">Zəng et</a>
                  <div className="border-t border-[var(--line-light)] mt-1 pt-1"><ConfirmButton asMenuItem action={deleteMessage} id={m.id} label="Sil" confirm="Mesaj silinsin?" /></div>
                </RowMenu>
              </div>
            </div>
            <p className="text-[16px] whitespace-pre-wrap">{m.message}</p>
          </article>
        );
      })}
      {!data?.length && <div className="a-card p-6"><Empty>Mesaj yoxdur</Empty></div>}
    </div>
  );
}
