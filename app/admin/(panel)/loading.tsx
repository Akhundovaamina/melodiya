// Yüklənmə halı: səhifə datası gələnə qədər skelet
export default function Loading() {
  return (
    <div className="max-w-[1180px]" aria-busy="true" aria-live="polite">
      <span className="sr-only">Yüklənir…</span>
      <div className="a-skel h-3 w-28" />
      <div className="a-skel h-10 w-72 mt-3 mb-8" />
      <div className="grid md:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => <div key={i} className="a-card p-6 grid gap-3"><div className="a-skel h-3 w-32" /><div className="a-skel h-12 w-24" /><div className="a-skel h-3 w-40" /></div>)}
      </div>
      <div className="a-card mt-6 p-6 grid gap-4">
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="a-skel h-5" style={{ width: `${90 - i * 8}%` }} />)}
      </div>
    </div>
  );
}
