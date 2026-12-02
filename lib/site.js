export const SITE_URL = 'https://www.logym.fit';

export function isPreviewDeployment() {
  return process.env.VERCEL_ENV === 'preview';
}
export const SITE_NAME = 'Logym';
export const WAITLIST_ENDPOINT =
  process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT || 'https://logym.onrender.com/waitlist';
export const LOGO_PATH = '/logym.svg';
export const DEFAULT_OG_IMAGE = '/og-default.png';
export const MARKETING_UPDATED = '2026-01-31';
export const BLOG_UPDATED = '2026-11-15';
export const BREAKPOINT_MD = 768;
export const CONTENT_WIDTH = 720;

export const CTA_TEXT =
  'Log weight and reps between sets, on a workout you built, and see visual progress. Free, no commitment.';

// Waitlist size shown next to the early-access form. Update this number in one place.
export const WAITLIST_COUNT = 100;
export const WAITLIST_SOCIAL_PROOF = `Join ${WAITLIST_COUNT}+ lifters on the waitlist`;

export function absoluteUrl(pathname = '/') {
  if (!pathname) return SITE_URL;
  if (/^https?:\/\//.test(pathname)) return pathname;
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_URL}${path}`;
}
