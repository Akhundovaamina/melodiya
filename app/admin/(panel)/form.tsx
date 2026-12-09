"use client";
// Admin formaları üçün vahid sistem: toast, sahə xətaları, gözləmə halı, silmə təsdiqi
import { createContext, useCallback, useContext, useEffect, useRef, useState, cloneElement, isValidElement } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import type { Action, Res } from "../result";

/* ---------- ⋯ menyu konteksti (RowMenu ui.tsx-də) ---------- */
export const MenuCtx = createContext<{ close: () => void }>({ close: () => {} });
export const useMenu = () => useContext(MenuCtx);

/* ---------- Toast ---------- */
type Toast = { id: number; text: string; kind: "ok" | "err" };
const ToastCtx = createContext<(text: string, kind?: "ok" | "err") => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const push = useCallback((text: string, kind: "ok" | "err" = "ok") => {
    const id = Date.now() + Math.random();
    setList((l) => [...l.slice(-2), { id, text, kind }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), kind === "err" ? 6000 : 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed z-[60] bottom-4 right-4 left-4 sm:left-auto grid gap-2 sm:w-[360px]" role="status" aria-live="polite">
        {list.map((t) => (
          <div key={t.id} className={`a-toast ${t.kind === "err" ? "a-toast-err" : ""}`}>
            <span aria-hidden className="a-toast-dot" />
            <span className="min-w-0">{t.text}</span>
            <button type="button" aria-label="Bağla" className="ml-auto text-[var(--ash)] hover:text-[var(--paper)]" onClick={() => setList((l) => l.filter((x) => x.id !== t.id))}>×</button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

const isNav = (e: unknown) => typeof (e as { digest?: unknown })?.digest === "string" && (e as { digest: string }).digest.startsWith("NEXT_");
const NET_ERR = "Serverə qoşulmaq alınmadı. İnterneti yoxla və yenidən cəhd et.";

async function run(action: Action, fd: FormData): Promise<Res> {
  try { return await action(fd); } catch (e) { if (isNav(e)) throw e; return { ok: false, error: NET_ERR }; }
}

/* ---------- Forma ---------- */
const FieldsCtx = createContext<Record<string, string>>({});

export function AForm({ action, success = "Yadda saxlandı", reset, redirectTo, className, children, id }: {
  action: Action; success?: string; reset?: boolean; redirectTo?: string; className?: string; children: React.ReactNode; id?: string;
}) {
  const toast = useToast();
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  return (
    <FieldsCtx.Provider value={fields}>
      <form
        id={id}
        ref={ref}
        noValidate
        className={className}
        action={async (fd) => {
          const r = await run(action, fd);
          if (r.ok) {
            setFields({});
            toast(r.msg ?? success);
            if (reset) ref.current?.reset();
            if (redirectTo) router.push(redirectTo);
          } else {
            setFields(r.fields ?? {});
            toast(r.error, "err");
            const first = r.fields && Object.keys(r.fields)[0];
            if (first) (ref.current?.querySelector(`[name="${first}"]`) as HTMLElement | null)?.focus();
          }
        }}
      >
        {children}
      </form>
    </FieldsCtx.Provider>
  );
}

/** Label üstdə + input + altında --ember-700 rəngli izah */
export function Field({ name, label, hint, className = "", children }: { name: string; label: string; hint?: string; className?: string; children: React.ReactElement<Record<string, unknown>> }) {
  const err = useContext(FieldsCtx)[name];
  const id = `f-${name}`;
  const input = isValidElement(children)
    ? cloneElement(children, { id: (children.props.id as string) ?? id, "aria-invalid": err ? true : undefined, "aria-describedby": err ? `${id}-err` : hint ? `${id}-hint` : undefined })
    : children;
  return (
    <div className={`a-field ${className}`}>
      <label className="a-label" htmlFor={(isValidElement(children) && (children.props.id as string)) || id}>{label}</label>
      {input}
      {err ? <p id={`${id}-err`} className="a-err">{err}</p> : hint ? <p id={`${id}-hint`} className="text-[13px] text-[var(--slate)]">{hint}</p> : null}
    </div>
  );
}

export function Submit({ children = "Yadda saxla", className = "a-btn", pendingText = "Saxlanılır…" }: { children?: React.ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending} aria-busy={pending}>{pending ? <><span className="a-spin" aria-hidden />{pendingText}</> : children}</button>;
}

export function FormActions({ cancelHref, saveLabel = "Yadda saxla" }: { cancelHref?: string; saveLabel?: string }) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      {cancelHref && <a href={cancelHref} className="a-btn-2">Ləğv et</a>}
      <Submit>{saveLabel}</Submit>
    </div>
  );
}

/* ---------- Bir kliklik əməliyyat (menyu bəndi və ya kiçik düymə) ---------- */
export function ActionButton({ action, fields, children, success = "Yadda saxlandı", className = "a-menu-item", icon }: {
  action: Action; fields: Record<string, string>; children: React.ReactNode; success?: string; className?: string; icon?: React.ReactNode;
}) {
  const toast = useToast();
  const menu = useMenu();
  const [busy, setBusy] = useState(false);
  return (
    <button type="button" role={className.includes("a-menu-item") ? "menuitem" : undefined} className={className} disabled={busy} aria-busy={busy} onClick={async () => {
      setBusy(true);
      const fd = new FormData();
      Object.entries(fields).forEach(([k, v]) => fd.set(k, v));
      const r = await run(action, fd);
      setBusy(false);
      (r.ok ? toast(r.msg ?? success) : toast(r.error, "err"));
      menu.close();
    }}>{busy ? <span className="a-spin" aria-hidden /> : icon}{children}</button>
  );
}

/* ---------- Silmə: təsdiq pəncərəsi ---------- */
export function ConfirmDelete({ action, id, label = "Sil", title, text, asMenuItem, extra, success = "Silindi", icon }: {
  action: Action; id: string; label?: string; title: string; text?: string; asMenuItem?: boolean; extra?: Record<string, string>; success?: string; icon?: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const menu = useMenu();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const d = ref.current;
    const onClick = (e: MouseEvent) => { if (e.target === d) d?.close(); };
    d?.addEventListener("click", onClick);
    return () => d?.removeEventListener("click", onClick);
  }, []);
  return (
    <>
      <button type="button" role={asMenuItem ? "menuitem" : undefined} className={asMenuItem ? "a-menu-item danger" : "a-btn-del"} onClick={() => { menu.close(); ref.current?.showModal(); }}>{icon}{label}</button>
      <dialog ref={ref} className="a-dialog" aria-labelledby={`dlg-${id}`}>
        <div className="p-6 grid gap-3">
          <h2 id={`dlg-${id}`} className="a-h2 !text-[22px]">{title}</h2>
          <p className="text-[15px] text-[var(--slate)]">{text ?? "Bu əməliyyatı geri qaytarmaq olmur."}</p>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" className="a-btn-2" autoFocus onClick={() => ref.current?.close()}>Ləğv et</button>
            <button type="button" className="a-btn-danger" disabled={busy} onClick={async () => {
              setBusy(true);
              const fd = new FormData();
              fd.set("id", id);
              Object.entries(extra ?? {}).forEach(([k, v]) => fd.set(k, v));
              const r = await run(action, fd);
              setBusy(false);
              ref.current?.close();
              (r.ok ? toast(r.msg ?? success) : toast(r.error, "err"));
            }}>{busy ? <><span className="a-spin" aria-hidden />Silinir…</> : "Bəli, sil"}</button>
          </div>
        </div>
      </dialog>
    </>
  );
}

/* ---------- Status seçimi (badge görünüşlü) ---------- */
const STATUS_STYLE: Record<string, string> = {
  new: "bg-[var(--ember-500)] text-[var(--graphite)] border-transparent",
  called: "bg-[var(--ember-100)] text-[var(--ember-900)] border-transparent",
  scheduled: "bg-[var(--graphite-2)] text-[var(--paper)] border-transparent",
  enrolled: "bg-transparent text-[var(--slate)] border-[var(--stone)]",
};
export function StatusSelect({ action, id, value, options }: { action: Action; id: string; value: string; options: { v: string; l: string }[] }) {
  const toast = useToast();
  const [v, setV] = useState(value);
  const [busy, setBusy] = useState(false);
  useEffect(() => setV(value), [value]);
  return (
    <>
      <label className="sr-only" htmlFor={`st-${id}`}>Status</label>
      <select
        id={`st-${id}`}
        value={v}
        disabled={busy}
        onChange={async (e) => {
          const prev = v, next = e.target.value;
          setV(next); setBusy(true);
          const fd = new FormData(); fd.set("id", id); fd.set("status", next);
          const r = await run(action, fd);
          setBusy(false);
          if (r.ok) toast(`Status: ${options.find((o) => o.v === next)?.l}`);
          else { setV(prev); toast(r.error, "err"); }
        }}
        className={`a-status ${STATUS_STYLE[v]} ${busy ? "opacity-60" : ""}`}
      >
        {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </>
  );
}

/* ---------- Şifrə gücü ---------- */
export function strength(p: string) {
  let s = 0;
  if (p.length >= 10) s++;
  if (p.length >= 14) s++;
  if (/[a-zəğıöüşç]/i.test(p) && /\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p) && /[A-ZƏĞIÖÜŞÇ]/.test(p)) s++;
  return s; // 0–4
}
export function PasswordFields() {
  const [p, setP] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const form = box.current?.closest("form");
    const clear = () => setP("");
    form?.addEventListener("reset", clear);
    return () => form?.removeEventListener("reset", clear);
  }, []);
  const s = strength(p);
  const label = !p ? "" : p.length < 10 ? "Çox qısadır — ən azı 10 simvol" : s <= 1 ? "Zəif — hərf və rəqəm qarışdır" : s === 2 ? "Orta — böyük hərf və simvol əlavə et" : "Güclü";
  return (
    <>
      <div ref={box} hidden />
      <Field name="password" label="Yeni şifrə" hint="Ən azı 10 simvol, hərf və rəqəm">
        <input name="password" type="password" autoComplete="new-password" className="a-input" value={p} onChange={(e) => setP(e.target.value)} />
      </Field>
      {p && (
        <div className="grid gap-1.5 -mt-2" aria-live="polite">
          <div className="grid grid-cols-4 gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className="h-[6px] rounded-full" style={{ background: i < Math.max(1, s) ? (s >= 3 ? "var(--ember-500)" : "var(--ember-700)") : "var(--line-light)" }} />)}</div>
          <p className={`text-[13px] ${s >= 3 ? "text-[var(--slate)]" : "text-[var(--ember-700)]"}`}>{label}</p>
        </div>
      )}
      <Field name="password2" label="Yeni şifrə təkrar">
        <input name="password2" type="password" autoComplete="new-password" className="a-input" />
      </Field>
    </>
  );
}

/* ---------- Xəta halında "Yenidən cəhd et" ---------- */
export function RetryButton({ reset }: { reset?: () => void }) {
  const router = useRouter();
  return <button type="button" className="a-btn" onClick={() => { router.refresh(); reset?.(); }}>Yenidən cəhd et</button>;
}

/** Bir neçə sahəyə aid ümumi xəta (məs. proqram cədvəli) */
export function FieldError({ name }: { name: string }) {
  const err = useContext(FieldsCtx)[name];
  return err ? <p role="alert" className="a-err">{err}</p> : null;
}

/* ---------- Rəng: real rəng qutusu + HEX yazmaq ---------- */
const HEX = /^#[0-9a-f]{6}$/i;
const lightHex = (h: string) => {
  if (!HEX.test(h)) return true;
  const n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.78;
};
export function ColorField({ name = "color", id, defaultValue }: { name?: string; id: string; defaultValue: string }) {
  const err = useContext(FieldsCtx)[name];
  const [hex, setHex] = useState((defaultValue || "#B8B5AE").toUpperCase());
  const valid = HEX.test(hex);
  const swatch = valid ? hex : "#B8B5AE";
  return (
    <div className="a-field">
      <label className="a-label" htmlFor={id}>Rəng</label>
      <div className="flex items-center gap-2">
        {/* Rəng qutusu alətin real rəngini göstərir; kliklə — sistem rəng seçicisi açılır */}
        <label className="relative w-11 h-11 shrink-0 rounded-[10px] cursor-pointer overflow-hidden" style={{ background: swatch, boxShadow: `inset 0 0 0 1px ${lightHex(swatch) ? "var(--inst-piano-edge)" : "rgb(var(--rgb-graphite) / .12)"}` }}>
          <span className="sr-only">Rəng seçicisi</span>
          <input type="color" value={swatch.toLowerCase()} onChange={(e) => setHex(e.target.value.toUpperCase())} className="absolute inset-0 opacity-0 cursor-pointer" tabIndex={-1} aria-hidden />
        </label>
        <input id={id} name={name} value={hex} onChange={(e) => { let v = e.target.value.trim().toUpperCase(); if (v && !v.startsWith("#")) v = "#" + v; setHex(v.slice(0, 7)); }}
          className="a-input a-mono !w-[120px] uppercase" spellCheck={false} autoComplete="off" maxLength={7} aria-invalid={!valid || !!err} aria-describedby={`${id}-hint`} placeholder="#EEECE8" />
      </div>
      <p id={`${id}-hint`} className={!valid || err ? "a-err" : "text-[13px] text-[var(--slate)]"}>{!valid ? "HEX formatında yaz: #EEECE8" : err ?? "Saytda alət nöqtəsi və vinil etiketi bu rəngdə görünür."}</p>
    </div>
  );
}
