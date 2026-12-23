import { COOKIE_CONSENT, COOKIE_CONSENT_KEY } from './legal';

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-LFJXE5CEGF';
export const GA_HOST = 'www.logym.fit';
export const CTA_EVENT_NAME = 'cta_early_access_click';
export const WAITLIST_SUBMIT_EVENT = 'waitlist_submit';
export const CONSENT_CHANGE_EVENT = 'logym-cookie-consent';

export const CTA_LOCATION = {
  blogPost: 'blog_cta',
  toolPage: 'tool_cta',
  landingHero: 'hero',
  landingFooter: 'final_cta',
  header: 'header',
  caseStudy: 'casestudy',
};

export function shouldIncludeGaSnippet({
  nodeEnv = process.env.NODE_ENV,
  vercelEnv = process.env.VERCEL_ENV,
} = {}) {
  if (nodeEnv !== 'production') return false;
  if (vercelEnv === 'preview') return false;
  return true;
}

export function shouldRunGa(hostname) {
  return hostname === GA_HOST;
}

export function readCookieConsent(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return null;
  try {
    return storage.getItem(COOKIE_CONSENT_KEY);
  } catch {
    return null;
  }
}

export function writeCookieConsent(value, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(COOKIE_CONSENT_KEY, value);
  } catch {
    // Storage can be blocked; still apply in-memory consent for this page.
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  }
}

export function analyticsStorageFor(consent) {
  return consent === COOKIE_CONSENT.accepted ? 'granted' : 'denied';
}

export function consentDefaultPayload(consent) {
  return {
    analytics_storage: analyticsStorageFor(consent),
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500,
  };
}

export function consentUpdatePayload(consent) {
  return {
    analytics_storage: analyticsStorageFor(consent),
  };
}

export function applyAnalyticsConsent(consent) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('consent', 'update', consentUpdatePayload(consent));
}

/** Best-effort clear of GA cookies after reject / withdraw. */
export function clearAnalyticsCookies() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const cookies = document.cookie ? document.cookie.split(';') : [];
  for (const raw of cookies) {
    const name = raw.split('=')[0]?.trim();
    if (!name) continue;
    if (name.startsWith('_ga') || name === '_gid') {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}`;
      document.cookie = `${name}=; Max-Age=0; path=/`;
    }
  }
}

export function acceptAnalyticsConsent() {
  writeCookieConsent(COOKIE_CONSENT.accepted);
  applyAnalyticsConsent(COOKIE_CONSENT.accepted);
}

export function rejectAnalyticsConsent() {
  writeCookieConsent(COOKIE_CONSENT.rejected);
  applyAnalyticsConsent(COOKIE_CONSENT.rejected);
  clearAnalyticsCookies();
}

function track(eventName, location, pagePath) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  if (readCookieConsent() !== COOKIE_CONSENT.accepted) return;
  window.gtag('event', eventName, {
    cta_location: location,
    page_path: pagePath || window.location.pathname,
  });
}

export function trackCtaClick(location, pagePath) {
  track(CTA_EVENT_NAME, location, pagePath);
}

export function trackWaitlistSubmit(location, pagePath) {
  track(WAITLIST_SUBMIT_EVENT, location, pagePath);
}
