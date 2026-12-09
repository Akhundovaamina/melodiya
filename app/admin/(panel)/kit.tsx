// Server tərəfdə də istifadə oluna bilən sadə admin komponentləri
import { Icon } from "./icons";

/** Hər səhifədə eyni başlıq: mono etiket + Bodoni başlıq + sağda əsas düymə */
export function PageHead({ label, title, action, sub }: { label: string; title: string; action?: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <p className="a-label">{label}</p>
        <h1 className="a-h1 mt-2">{title}</h1>
        {sub && <div className="mt-2 text-[16px] text-[var(--slate)]">{sub}</div>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </header>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 py-4 text-[15px] text-[var(--slate)]">
      <span className="text-[var(--stone)]">{Icon.empty}</span>{children}
    </p>
  );
}

export function Progress({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div className="h-[6px] rounded-full bg-[var(--line-light)] overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <div className="h-full rounded-full bg-[var(--ember-500)]" style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Boş hal: ikon + qısa izah + əsas düymə */
export function EmptyState({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="grid justify-items-center text-center gap-3 px-6 py-12">
      <span className="grid place-items-center w-12 h-12 rounded-full bg-[rgb(var(--rgb-ember-100)/.6)] text-[var(--ember-700)]">{Icon.empty}</span>
      <p className="font-display text-[24px] leading-tight">{title}</p>
      {text && <p className="max-w-[420px] text-[15px] text-[var(--slate)]">{text}</p>}
      {action && <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

/** Bakı vaxtı ilə tarix: "21 dekabr 2026, 18:00" */
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
export function fmtBaku(iso: string, o: { year?: boolean; time?: boolean } = {}) {
  const d = new Date(new Date(iso).getTime() + 4 * 3600e3);
  const date = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${o.year ? ` ${d.getUTCFullYear()}` : ""}`;
  return o.time === false ? date : `${date}, ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

/** Rəng açıqdırsa (məs. piano #EEECE8) — görünsün deyə #B8B5AE kənar */
export function isLight(hex: string | null | undefined) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? "");
  if (!m) return true;
  const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.78;
}
export const instDot = (color: string | null | undefined) => ({
  background: color || "transparent",
  boxShadow: isLight(color) ? "inset 0 0 0 1px var(--inst-piano-edge)" : undefined,
});
