import { WAITLIST_ENDPOINT } from '@/lib/site';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value || '').trim());
}

export function readUtm(search = '') {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  return {
    source: params.get('utm_source') || '',
    medium: params.get('utm_medium') || '',
    campaign: params.get('utm_campaign') || '',
    content: params.get('utm_content') || '',
    term: params.get('utm_term') || '',
  };
}

export function buildWaitlistPayload({ email, source, page, company = '', search = '' }) {
  return {
    email: String(email || '').trim(),
    source,
    page,
    utm: readUtm(search),
    company,
  };
}

export function submitWaitlist(payload, { signal } = {}) {
  return fetch(WAITLIST_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: signal ? false : true,
    signal,
  });
}
