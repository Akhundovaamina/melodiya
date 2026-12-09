import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getConcertBySlug, getInstruments, getContact } from "@/lib/data";
import { SiteProvider } from "@/components/SiteProvider";
import { Header, MobileBar } from "@/components/Header";
import { Footer } from "@/sections/Footer";
import { ConcertPage } from "@/sections/ConcertPage";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getConcertBySlug((await params).slug);
  if (!data) return { title: "Melodiya" };
  return { title: `${data.concert.title} — Melodiya`, description: data.concert.caption || `${data.concert.title} · ${data.concert.venue}` };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  // Gizlədilmiş və ya olmayan konsert → 404 (RLS gizli konserti ziyarətçiyə qaytarmır)
  const [data, instruments, contact] = await Promise.all([getConcertBySlug(slug), getInstruments(), getContact()]);
  if (!data) notFound();
  return (
    <SiteProvider>
      <Header home={false} />
      <main id="main">
        <ConcertPage concert={data.concert} past={data.past} poster={data.poster} instruments={instruments} contact={contact} />
      </main>
      <Footer contact={contact} />
      <MobileBar contact={contact} />
    </SiteProvider>
  );
}
