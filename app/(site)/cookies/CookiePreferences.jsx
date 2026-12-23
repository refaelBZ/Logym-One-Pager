'use client';

import { useEffect, useState } from 'react';
import {
  acceptAnalyticsConsent,
  readCookieConsent,
  rejectAnalyticsConsent,
} from '@/lib/analytics';
import { COOKIE_CONSENT } from '@/lib/legal';
import styles from './cookies.module.scss';

export default function CookiePreferences() {
  const [consent, setConsent] = useState(null);

  useEffect(() => {
    setConsent(readCookieConsent());
    const sync = () => setConsent(readCookieConsent());
    window.addEventListener('logym-cookie-consent', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('logym-cookie-consent', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const accept = () => {
    acceptAnalyticsConsent();
    setConsent(COOKIE_CONSENT.accepted);
  };

  const reject = () => {
    rejectAnalyticsConsent();
    setConsent(COOKIE_CONSENT.rejected);
  };

  const statusLabel =
    consent === COOKIE_CONSENT.accepted
      ? 'Analytics accepted'
      : consent === COOKIE_CONSENT.rejected
        ? 'Essential only'
        : 'No choice saved yet';

  return (
    <div className={styles.panel}>
      <p>
        Current preference: <strong>{statusLabel}</strong>
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.reject} onClick={reject}>
          Essential only
        </button>
        <button type="button" className={styles.accept} onClick={accept}>
          Accept analytics
        </button>
      </div>
    </div>
  );
}
