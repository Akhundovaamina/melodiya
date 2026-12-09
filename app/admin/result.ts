// Server action-ların nəticəsi: UI bunu toast və sahə xətalarına çevirir
export type Res = { ok: true; msg?: string } | { ok: false; error: string; fields?: Record<string, string> };
export type Action = (f: FormData) => Promise<Res>;
