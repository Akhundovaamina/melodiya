import Link from "next/link";
import { requireAdmin, INST_NAMES } from "@/lib/admin";
import { setMessageRead, deleteMessage } from "../../actions";
import { RowMenu } from "../ui";
import { ActionButton, ConfirmDelete } from "../form";
import { PageHead, EmptyState, instDot } from "../kit";

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;

export default async function Messages({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { sb } = await requireAdmin();
  const f = (await searchParams).f === "unread" ? "unread" : "all";
  let q = sb.from("teacher_messages").select("*, teachers(name, instrument_slug)").order("created_at", { ascending: false });
  if (f === "unread") q = q.eq("is_read", false);
  const { data, error } = await q;
  if (error) throw new Error("messages: " + error.message);
  const list = data ?? [];
  const unread = f === "unread" ? list.length : list.filter((m) => !m.is_read).length;
  return (
    <div className="max-w-[900px]">
      <PageHead label="“Müəllimə yaz” forması" title="Mesajlar" sub={`${unread} oxunmamış`} />
      <nav className="flex gap-2 -mt-2 mb-6" aria-label="Filtr">
        <Link href="/admin/messages" className="a-chip" aria-current={f === "all"}>Hamısı</Link>
        <Link href="/admin/messages?f=unread" className="a-chip" aria-current={f === "unread"}>Oxunmamış</Link>
      </nav>
      <div className="grid gap-4">
        {list.map((m) => {
          const t = m.teachers as { name: string; instrument_slug: string } | null;
          return (
            <article key={m.id} className="a-card p-6 grid gap-3 relative overflow-hidden">
              {!m.is_read && <span aria-hidden className="absolute left-0 top-0 bottom-0 w-[3px] bg-[var(--ember-500)]" />}
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 flex-wrap">{m.is_read ? <span className="a-badge a-badge-line">Oxunub</span> : <span className="a-badge a-badge-ember">Yeni</span>}<b>{m.name}</b> <a href={tel(String(m.phone))} className="a-mono hover:text-[var(--ember-700)]">{m.phone}</a></p>
                  <p className="text-[14px] text-[var(--slate)] mt-1 flex items-center gap-2 flex-wrap">{t ? <><span className="a-dot" style={instDot(t.instrument_slug)} />{t.name} · {INST_NAMES[t.instrument_slug]}</> : "Müəllim silinib"} <span className="a-mono text-[12px]">· {new Date(m.created_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span></p>
                </div>
                <div className="flex items-center gap-2">
                  {!m.is_read && <ActionButton action={setMessageRead} fields={{ id: m.id, to: "1" }} className="a-btn-2 a-btn-sm">Oxundu</ActionButton>}
                  <RowMenu>
                    {m.is_read && <ActionButton action={setMessageRead} fields={{ id: m.id, to: "0" }}>Oxunmamış et</ActionButton>}
                    <a href={tel(String(m.phone))} className="a-menu-item">Zəng et</a>
                    <div className="border-t border-[var(--line-light)] mt-1 pt-1"><ConfirmDelete asMenuItem action={deleteMessage} id={m.id} title="Mesaj silinsin?" text={`${m.name} — bu əməliyyatı geri qaytarmaq olmur.`} /></div>
                  </RowMenu>
                </div>
              </div>
              <p className="text-[16px] whitespace-pre-wrap break-words">{m.message}</p>
            </article>
          );
        })}
        {!list.length && (
          <div className="a-card">
            {f === "unread"
              ? <EmptyState title="Oxunmamış mesaj yoxdur" text="Hamısı oxunub." action={<Link href="/admin/messages" className="a-btn">Bütün mesajlar</Link>} />
              : <EmptyState title="Hələ mesaj yoxdur" text="Saytda müəllim kartındakı “Müəllimə yaz” formasından gələn mesajlar burada görünəcək." action={<a href="/#teachers" target="_blank" rel="noopener" className="a-btn">Müəllimlərə bax ↗</a>} />}
          </div>
        )}
      </div>
    </div>
  );
}
