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
  phone: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>,
  chat: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20z" /></svg>,
  trash: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>,
  edit: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13 7l4 4" /></svg>,
  eye: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>,
  eyeOff: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.3 6.3C3.6 8.1 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.5 4.5-1.2" /></svg>,
  check: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><path d="M4 12l5 5L20 6" /></svg>,
  dot: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><circle cx="12" cy="12" r="4" /></svg>,
  move: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><path d="M7 7h12M15 3l4 4-4 4M17 17H5M9 13l-4 4 4 4" /></svg>,
  note: <svg width="16" height="16" viewBox="0 0 24 24" {...P}><path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3" /></svg>,
  chevron: <svg width="14" height="14" viewBox="0 0 24 24" {...P}><path d="M6 9l6 6 6-6" /></svg>,
  empty: <svg width="20" height="20" viewBox="0 0 24 24" {...P}><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></svg>,
};

