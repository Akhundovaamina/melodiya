// Public sayt: noise yalnız burada (admin paneldə effekt yoxdur)
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <div className="noise">{children}</div>;
}
