import Script from 'next/script';
import {
  GA_HOST,
  GA_MEASUREMENT_ID,
  shouldIncludeGaSnippet,
} from '@/lib/analytics';
import { COOKIE_CONSENT, COOKIE_CONSENT_KEY } from '@/lib/legal';

// GA4 gtag only (not a GTM container). Consent Mode v2 defaults analytics
// storage to denied until the visitor accepts via CookieConsent.
export default function GoogleAnalytics() {
  if (!shouldIncludeGaSnippet()) return null;

  const id = JSON.stringify(GA_MEASUREMENT_ID);
  const host = JSON.stringify(GA_HOST);
  const storageKey = JSON.stringify(COOKIE_CONSENT_KEY);
  const accepted = JSON.stringify(COOKIE_CONSENT.accepted);

  return (
    <Script id="ga4" strategy="afterInteractive">
      {`(function () {
        if (location.hostname !== ${host}) return;
        var id = ${id};
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        var choice = null;
        try { choice = localStorage.getItem(${storageKey}); } catch (e) {}
        window.gtag('consent', 'default', {
          analytics_storage: choice === ${accepted} ? 'granted' : 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
          wait_for_update: 500
        });
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
        document.head.appendChild(s);
        window.gtag('js', new Date());
        window.gtag('config', id);
      })();`}
    </Script>
  );
}
