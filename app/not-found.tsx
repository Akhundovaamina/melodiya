"use client";
import { SiteProvider, useSite } from "@/components/SiteProvider";
import { Logo, Sparkle } from "@/components/ui";
import { playNote } from "@/lib/sound";

function Body() {
  const { t, sound } = useSite();
  return (
    <main className="theme-dark min-h-[100svh] bg-cream text-ink flex flex-col">
      <div className="px-5 md:px-10 pt-8 flex justify-between items-center">
        <a href="/" aria-label="Melodiya"><Logo size={30} /></a>
        <span className="mono-label text-muted">FIG. 404</span>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center text-center px-5">
        <h1 className="flex items-center font-display leading-none text-[clamp(140px,28vw,380px)] tracking-[-0.03em]" aria-label="404">
          <span aria-hidden>4</span>
          {/* "0" — gitaranın səs dəliyi */}
          <button
            type="button"
            aria-label="♪"
            onClick={() => sound && playNote("guitar", 196)}
            className="group relative mx-[0.04em] w-[0.72em] h-[0.72em] translate-y-[0.03em]"
          >
            <svg viewBox="0 0 200 200" className="w-full h-full group-hover:[animation:shake_.35s_ease-in-out_infinite]" aria-hidden>
              <g style={{ animation: "spin 24s linear infinite", transformOrigin: "100px 100px" }}>
                <circle cx="100" cy="100" r="96" fill="var(--graphite-2)" />
                {Array.from({ length: 36 }, (_, i) => (
                  <circle key={i} cx={100 + Math.cos((i / 36) * Math.PI * 2) * 84} cy={100 + Math.sin((i / 36) * Math.PI * 2) * 84} r="4" fill="none" stroke="var(--ember-700)" strokeWidth="1.2" />
                ))}
                <circle cx="100" cy="100" r="74" fill="none" stroke="var(--ash)" strokeWidth="1" />
                <circle cx="100" cy="100" r="66" fill="var(--graphite)" />
                {[-15, -9, -3, 3, 9, 15].map((x) => <line key={x} x1={100 + x} x2={100 + x} y1="0" y2="200" stroke="var(--paper)" strokeOpacity=".7" strokeWidth={1 + Math.abs(x) / 15} />)}
              </g>
            </svg>
          </button>
          <span aria-hidden>4</span>
        </h1>
        <p className="mt-6 font-display italic text-[clamp(30px,4vw,48px)]">{t.notFound.text}</p>
        <a href="/" className="btn btn-primary mt-10">{t.notFound.back}</a>
        <Sparkle size={16} className="mt-14" />
      </div>
    </main>
  );
}

export default function NotFound() {
  return <div className="noise"><SiteProvider><Body /></SiteProvider></div>;
}
