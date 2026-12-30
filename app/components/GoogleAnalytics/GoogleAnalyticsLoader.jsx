'use client';

import { useEffect } from 'react';
import {
  CONSENT_CHANGE_EVENT,
  readCookieConsent,
  syncGoogleAnalytics,
} from '@/lib/analytics';

// GA4 gtag only (not a GTM container), requested only after consent.
export default function GoogleAnalyticsLoader() {
  useEffect(() => {
    const onChange = (event) => syncGoogleAnalytics(event.detail);
    // Covers a choice made or withdrawn in another tab.
    const onStorage = () => syncGoogleAnalytics(readCookieConsent());

    syncGoogleAnalytics(readCookieConsent());
    window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return null;
}
