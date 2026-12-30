import { Manrope, Space_Grotesk } from "next/font/google";
import CookieConsent from "./components/CookieConsent";
import GoogleAnalytics from "./components/GoogleAnalytics";
import JsonLd from "./components/blog/JsonLd";
import { organizationSchema } from "@/lib/schema";
import { isPreviewDeployment, SITE_URL } from "@/lib/site";
import '../styles/globals.scss';

const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const display = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Logym - Effortless real-time workout logging. Progress you can see.",
    template: "%s | Logym",
  },
  description: "A workout log for strength training. Record weight, reps and difficulty during your workout and see how your lifts change over time.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/logym.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    other: [{ rel: "manifest", url: "/site.webmanifest" }],
  },
  // Preview URLs are public enough to be crawled. Keep them out of the index.
  ...(isPreviewDeployment()
    ? { robots: { index: false, follow: false } }
    : {}),
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090B09",
  colorScheme: "dark",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${body.variable} ${display.variable}`}>
        <GoogleAnalytics />
        <CookieConsent />
        <JsonLd data={organizationSchema()} />
        {children}
      </body>
    </html>
  );
}
