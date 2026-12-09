import {
  getInstruments, getAgeGroups, getTeachers, getUpcomingConcert, getPastConcerts, getReviews, getPricing, getContact,
} from "@/lib/data";
import { SiteProvider } from "@/components/SiteProvider";
import { Header, MobileBar } from "@/components/Header";
import { Hero } from "@/sections/Hero";
import { Instruments } from "@/sections/Instruments";
import { PlayFirstNote } from "@/sections/PlayFirstNote";
import { FirstLesson } from "@/sections/FirstLesson";
import { Concert } from "@/sections/Concert";
import { Duet } from "@/sections/Duet";
import { Teachers } from "@/sections/Teachers";
import { Prices } from "@/sections/Prices";
import { Reviews, Faq } from "@/sections/ReviewsFaq";
import { TrialForm } from "@/sections/TrialForm";
import { Footer } from "@/sections/Footer";

export const revalidate = 60;

export default async function HomePage() {
  const [instruments, teachers, concert, past, reviews, pricing, contact, ageGroups] = await Promise.all([
    getInstruments(), getTeachers(), getUpcomingConcert(), getPastConcerts(), getReviews(), getPricing(), getContact(), getAgeGroups(),
  ]);
  return (
    <SiteProvider>
      <Header />
      <main id="main">
        <Hero instruments={instruments} />
        <Instruments instruments={instruments} />
        <PlayFirstNote instruments={instruments} />
        <FirstLesson />
        <Concert concert={concert} past={past} instruments={instruments} />
        <Duet pricing={pricing} />
        <Teachers teachers={teachers} instruments={instruments} />
        <Prices pricing={pricing} instruments={instruments} />
        <Reviews reviews={reviews} />
        <Faq />
        <TrialForm instruments={instruments} ageGroups={ageGroups} />
      </main>
      <Footer contact={contact} />
      <MobileBar contact={contact} />
    </SiteProvider>
  );
}
