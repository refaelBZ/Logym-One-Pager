import styles from "./page.module.scss";
import Hero from "./components/Hero";
import TrustStrip from "./components/TrustStrip";
import ProblemSection from "./components/ProblemSection";
import SolutionSection from "./components/SolutionSection";
import BenefitsSection from "./components/BenefitsSection";
import ProgressSection from "./components/ProgressSection";
import FinalCTA from "./components/FinalCTA";
import Footer from "./components/Footer";
import SkipLink from "./components/SkipLink";
import SiteHeader from "./components/SiteHeader";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/site";

const title = "Logym - Stop Checking Boxes. Start Seeing Results.";
const description = "Logym is a workout tracker: log weight and reps in seconds and see your progress over time.";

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
        alt: "Logym — Stop checking boxes. Start seeing results.",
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
    <div className={styles.page}>
      <SkipLink />
      <SiteHeader variant="landing" current="home" />
      <main id="main" className={styles.main} tabIndex={-1}>
        <Hero />
        <TrustStrip />
        <ProblemSection />
        <SolutionSection />
        <BenefitsSection />
        <ProgressSection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
