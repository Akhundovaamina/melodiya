"use client";
import { useEffect, useRef, useState } from "react";

/** Scroll-da görünəndə `is-in` sinfi əlavə edir. */
export function useInView<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [inView, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { threshold, rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

export function Reveal({ children, className = "", delay = 0, as: Tag = "div" }: { children: React.ReactNode; className?: string; delay?: number; as?: "div" | "li" | "article" | "section" }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.15);
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={`reveal ${inView ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/** Başlıq + arxasında nəhəng solğun təkrarı + hairline (referans 06) */
export function SectionHeading({
  label, title, titleItalic, lead, dark = false, align = "left", id,
}: { label: string; title: string; titleItalic?: string; lead?: string; dark?: boolean; align?: "left" | "center"; id?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const ghost = `${title}${titleItalic ? " " + titleItalic : ""}`;
  return (
    <div ref={ref} className={`relative ${align === "center" ? "text-center" : ""} ${inView ? "is-in" : ""}`}>
      <div className="flex items-center gap-4 mb-8">
        <span className="mono-label text-muted">{label}</span>
        <span className="flex-1 h-px origin-left transition-transform duration-[1400ms]" style={{ background: "var(--c-head-line)", opacity: .7, transform: inView ? "scaleX(1)" : "scaleX(0)", transitionTimingFunction: "var(--ease-soft)" }} />
      </div>
      <div className="relative">
        <span aria-hidden className={`pointer-events-none select-none absolute -top-[0.38em] ${align === "center" ? "left-1/2 -translate-x-1/2" : "-left-[0.04em]"} font-display whitespace-nowrap leading-none text-[clamp(84px,15vw,230px)] text-ink/[.05]`}>
          {ghost}
        </span>
        <h2 id={id} className={`relative font-display leading-[0.98] tracking-[-0.01em] text-[clamp(44px,7vw,96px)] text-ink`}>
          <span className="split-line"><span>{title}{titleItalic && <> <em className="italic">{titleItalic}</em></>}</span></span>
        </h2>
      </div>
      {lead && <p className={`relative mt-6 max-w-[34ch] text-[19px] leading-relaxed ${align === "center" ? "mx-auto" : ""} text-ink/75`}>{lead}</p>}
    </div>
  );
}

export function Sparkle({ size = 14, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={`sparkle ${className}`} style={style} aria-hidden>
      <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill="var(--c-spark, var(--stone))" />
    </svg>
  );
}

/** Ştrix-kod (dekorativ, koddan deterministik) */
export function Barcode({ code, className = "", color = "currentColor", height = 44 }: { code: string; className?: string; color?: string; height?: number }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  let h = 0;
  for (let i = 0; i < code.length * 4; i++) {
    h = (h * 31 + code.charCodeAt(i % code.length) + i * 7) % 997;
    const w = 1 + (h % 3);
    if (i % 2 === 0) bars.push({ x, w });
    x += w + 1 + (h % 2);
  }
  return (
    <svg viewBox={`0 0 ${x} ${height}`} preserveAspectRatio="none" className={className} style={{ height }} aria-hidden>
      {bars.map((b, i) => <rect key={i} x={b.x} y={0} width={b.w} height={height} fill={color} />)}
    </svg>
  );
}

/** Melodiya loqosu: Bodoni yazısı, "o" hərfi kiçik vinil (rəng bölmənin temasından gəlir) */
export function Logo({ className = "", size = 28 }: { className?: string; dark?: boolean; size?: number }) {
  return (
    <span className={`inline-flex items-baseline font-display leading-none text-ink ${className}`} style={{ fontSize: size }} role="img" aria-label="Melodiya">
      <span aria-hidden>Mel</span>
      <svg aria-hidden viewBox="0 0 40 40" style={{ width: "0.56em", height: "0.56em", margin: "0 0.02em", transform: "translateY(0.02em)" }}>
        <circle cx="20" cy="20" r="19" fill="var(--c-ink)" />
        <circle cx="20" cy="20" r="15" fill="none" stroke="var(--c-cream)" strokeOpacity=".22" strokeWidth=".8" />
        <circle cx="20" cy="20" r="11.5" fill="none" stroke="var(--c-cream)" strokeOpacity=".18" strokeWidth=".8" />
        <circle cx="20" cy="20" r="7.5" fill="var(--ember-500)" />
        <circle cx="20" cy="20" r="1.6" fill="var(--graphite)" />
      </svg>
      <span aria-hidden>diya</span>
    </span>
  );
}
