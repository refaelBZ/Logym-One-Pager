export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-LFJXE5CEGF';
export const GA_HOST = 'www.logym.fit';
export const CTA_EVENT_NAME = 'cta_early_access_click';
export const WAITLIST_SUBMIT_EVENT = 'waitlist_submit';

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

function track(eventName, location, pagePath) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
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
