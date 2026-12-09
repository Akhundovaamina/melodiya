"use client";
import { useSite } from "@/components/SiteProvider";
import { LangSwitch } from "@/components/Header";
import { Sparkle } from "@/components/ui";
import type { ContactInfo } from "@/types";

export function Footer({ contact }: { contact: ContactInfo }) {
  const { t } = useSite();
  return (
    <footer id="site-footer" className="theme-dark relative bg-cream text-ink pt-24 pb-32 md:pb-12 overflow-hidden">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="grid md:grid-cols-[1.2fr_1fr_1fr_1fr] gap-10">
          <div>
            <p className="font-display italic text-[30px] leading-tight max-w-[16ch]">{t.footer.tagline}</p>
            <div className="mt-6"><LangSwitch up /></div>
          </div>
          <div>
            <p className="mono-label text-ink/55">{t.footer.address}</p>
            <p className="mt-3 text-[18px]">{contact.address}</p>
            <a href={contact.map_url} target="_blank" rel="noopener" className="mt-4 group block rounded-[18px] overflow-hidden border border-ink/15 relative h-[110px]">
              <svg viewBox="0 0 240 110" className="absolute inset-0 w-full h-full" aria-hidden preserveAspectRatio="xMidYMid slice">
                {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1="0" x2="240" y1={i * 14} y2={i * 14 + 8} stroke="var(--paper)" strokeOpacity=".07" />)}
                {Array.from({ length: 12 }, (_, i) => <line key={`v${i}`} y1="0" y2="110" x1={i * 22} x2={i * 22 - 10} stroke="var(--paper)" strokeOpacity=".07" />)}
                <path d="M0,80 C60,60 120,95 240,58" stroke="var(--ash)" strokeOpacity=".5" fill="none" />
                <circle cx="128" cy="52" r="14" fill="var(--ember-500)" fillOpacity=".25" />
                <circle cx="128" cy="52" r="5" fill="var(--ember-500)" />
              </svg>
              <span className="absolute left-3 bottom-2 font-mono text-[12px] tracking-[.08em] uppercase text-ink/80 group-hover:text-ink">{t.footer.map} →</span>
            </a>
          </div>
          <div>
            <p className="mono-label text-ink/55">{t.footer.hours}</p>
            <p className="mt-3 text-[18px]">{t.footer.hoursText}</p>
          </div>
          <div>
            <p className="mono-label text-ink/55">{t.footer.contact}</p>
            <ul className="mt-3 grid gap-2 text-[18px]">
              <li><a className="hover:text-num transition-colors" href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a></li>
              <li><a className="hover:text-num transition-colors" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener">WhatsApp ↗</a></li>
              <li><a className="hover:text-num transition-colors" href={`https://instagram.com/${contact.instagram}`} target="_blank" rel="noopener">Instagram ↗</a></li>
            </ul>
          </div>
        </div>

        <div className="relative mt-20 md:mt-28">
          <Sparkle size={18} className="absolute right-[6%] -top-6" />
          <p aria-hidden className="font-display leading-[0.8] tracking-[-0.03em] text-[clamp(84px,20.5vw,320px)] text-ink select-none whitespace-nowrap">
            Mel<svg aria-hidden viewBox="0 0 40 40" style={{ display: "inline-block", verticalAlign: "baseline", width: "0.58em", height: "0.58em", margin: "0 0.03em", transform: "translateY(0.02em)" }}>
              <g style={{ transformOrigin: "20px 20px", animation: "spin 20s linear infinite" }}>
                <circle cx="20" cy="20" r="19.5" fill="var(--c-ink)" />
                {[16.5, 14.5, 12.5, 10.5].map((r) => <circle key={r} cx="20" cy="20" r={r} fill="none" stroke="var(--graphite)" strokeOpacity=".22" strokeWidth=".35" />)}
                <circle cx="20" cy="20" r="7.2" fill="var(--ember-500)" />
                <path d="M20,14.6 a5.4,5.4 0 0,1 5.1,3.6" fill="none" stroke="var(--graphite)" strokeOpacity=".5" strokeWidth=".5" />
                <circle cx="20" cy="20" r="1.3" fill="var(--graphite)" />
              </g>
            </svg>diya
          </p>
        </div>
        <div className="mt-10 pt-6 border-t border-ink/15 flex flex-col md:flex-row gap-3 justify-between mono-label text-ink/50">
          <span>© {new Date().getFullYear()} Melodiya · {t.footer.rights}</span>
          <span>{t.footer.madeBy}</span>
        </div>
      </div>
    </footer>
  );
}
