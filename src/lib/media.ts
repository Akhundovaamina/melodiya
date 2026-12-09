import type { InstrumentSlug } from "@/types";
// Real alət şəkilləri (fonu təmizlənmiş, şəffaf)
export const INSTRUMENT_PHOTO: Partial<Record<InstrumentSlug, string>> = {
  piano: "/instruments/piano.webp",
  guitar: "/instruments/guitar.webp",
  vocal: "/instruments/vocal.webp",
  violin: "/instruments/violin.webp",
  tar: "/instruments/tar.webp",
  nagara: "/instruments/nagara.webp",
  kamancha: "/instruments/kamancha.webp",
};
export const instColor = (slug: InstrumentSlug) => `var(--inst-${slug})`;

// "İlk notunu çal" səhnəsi üçün qaranlıq blueprint illüstrasiyalar
export const STAGE_ART: Partial<Record<InstrumentSlug, string>> = {
  piano: "/stage/piano.webp",
  tar: "/stage/tar.webp",
  kamancha: "/stage/kamancha.webp",
  violin: "/stage/violin.webp",
};
