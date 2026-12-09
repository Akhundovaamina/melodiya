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

/** Formanın sonu: sağda Ləğv et + Yadda saxla */
export function FormActions({ cancelHref, saveLabel = "Yadda saxla" }: { cancelHref?: string; saveLabel?: string }) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      {cancelHref && <a href={cancelHref} className="a-btn-2">Ləğv et</a>}
      <button className="a-btn">{saveLabel}</button>
    </div>
  );
}

export const instDot = (slug: string | null) => ({
  background: slug ? `var(--inst-${slug})` : "var(--stone)",
  boxShadow: slug === "piano" || !slug ? "inset 0 0 0 1px var(--inst-piano-edge)" : undefined,
});
