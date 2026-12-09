"use client";
import { useRef, useState } from "react";

/** Silmə kimi geri qaytarılmayan əməliyyatlar üçün iki addımlı təsdiq (brauzer dialoqu olmadan) */
export function ConfirmButton({ action, id, label, confirm, extra }: { action: (f: FormData) => Promise<void>; id: string; label: string; confirm: string; extra?: Record<string, string> }) {
  const [ask, setAsk] = useState(false);
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form ref={ref} action={action} className="inline-flex flex-col items-start gap-2">
      <input type="hidden" name="id" value={id} />
      {extra && Object.entries(extra).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {!ask ? (
        <button type="button" className="a-btn-ghost a-btn-danger" onClick={() => setAsk(true)}>{label}</button>
      ) : (
        <div className="grid gap-2 max-w-[220px]">
          <p className="text-[13px] text-[var(--ember-900)]">{confirm}</p>
          <div className="flex gap-2">
            <button type="submit" className="a-btn !min-h-9 !px-3 !text-[14px]">Bəli, sil</button>
            <button type="button" className="a-btn-ghost !min-h-9 !px-3 !text-[14px]" onClick={() => setAsk(false)}>Ləğv</button>
          </div>
        </div>
      )}
    </form>
  );
}
