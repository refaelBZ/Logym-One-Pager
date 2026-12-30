import Hero from "./components/Hero";
import Section from "./components/Section";
import SiteShell from "./components/SiteShell";
import SolutionSection from "./components/SolutionSection";
import BenefitsSection from "./components/BenefitsSection";
import ProgressSection from "./components/ProgressSection";
import FinalCTA from "./components/FinalCTA";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/site";

const title = "Logym - Effortless real-time workout logging. Progress you can see.";
const description = "A workout log for strength training. Record weight, reps and difficulty during your workout and see how your lifts change over time.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    siteName: "Logym",
    locale: "en_US",
    title,
    description,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Logym — Effortless real-time workout logging. Progress you can see.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function Home() {
  return (
    <SiteShell current="home">
      <Hero />
      <Section
        title="Still scrolling through notes between sets?"
        lead="Finding last week's numbers and writing down today's are two separate chores. Logym puts your previous values in the controls you use to record the current set."
      />
      <SolutionSection />
      <BenefitsSection />
      <ProgressSection />
      <FinalCTA />
    </SiteShell>
  );
}
