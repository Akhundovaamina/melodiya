// Server və client komponentlərində istifadə olunan ikonlar
/* ---------- İkonlar (1.6px xətt) ---------- */
const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export const Icon = {
  dash: <svg width="18" height="18" viewBox="0 0 24 24" {...P}><rect x="3" y="3" width="7" height="9" rx="2" /><rect x="14" y="3" width="7" height="5" rx="2" /><rect x="14" y="12" width="7" height="9" rx="2" /><rect x="3" y="16" width="7" height="5" rx="2" /></svg>,
  inbox: <svg width="18" height="18" viewBox="0 0 24 24" {...P}><path d="M4 13l2.5-8h11L20 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" /><path d="M4 13h5l1.5 2.5h3L15 13h5" /></svg>,
  ticket: <svg width="18" height="18" viewBox="0 0 24 24" {...P}><path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 0 0-4V6H3z" /><path d="M14 6v12" strokeDasharray="2 2" /></svg>,
  layers: <svg width="18" height="18" viewBox="0 0 24 24" {...P}><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></svg>,
  mail: <svg width="18" height="18" viewBox="0 0 24 24" {...P}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>,
  key: <svg width="18" height="18" viewBox="0 0 24 24" {...P}><circle cx="8" cy="14" r="4" /><path d="M11 11l9-9M16 6l3 3" /></svg>,
  out: <svg width="18" height="18" viewBox="0 0 24 24" {...P}><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11" /></svg>,
  ext: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>,
  more: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>,
  menu: <svg width="22" height="22" viewBox="0 0 24 24" {...P}><path d="M4 8h16M4 16h16" /></svg>,
  close: <svg width="22" height="22" viewBox="0 0 24 24" {...P}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  empty: <svg width="20" height="20" viewBox="0 0 24 24" {...P}><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></svg>,
};

