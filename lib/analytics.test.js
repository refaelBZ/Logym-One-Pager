import { describe, expect, it } from 'vitest';
import {
  analyticsStorageFor,
  consentDefaultPayload,
  consentUpdatePayload,
  readCookieConsent,
  shouldIncludeGaSnippet,
  shouldRunGa,
  writeCookieConsent,
} from './analytics';
import { COOKIE_CONSENT, COOKIE_CONSENT_KEY } from './legal';

describe('shouldIncludeGaSnippet', () => {
  it('includes only production non-preview', () => {
    expect(shouldIncludeGaSnippet({ nodeEnv: 'production', vercelEnv: 'production' })).toBe(true);
    expect(shouldIncludeGaSnippet({ nodeEnv: 'production', vercelEnv: undefined })).toBe(true);
    expect(shouldIncludeGaSnippet({ nodeEnv: 'production', vercelEnv: 'preview' })).toBe(false);
    expect(shouldIncludeGaSnippet({ nodeEnv: 'development', vercelEnv: 'production' })).toBe(false);
  });
});

describe('shouldRunGa', () => {
  it('gates on www.logym.fit', () => {
    expect(shouldRunGa('www.logym.fit')).toBe(true);
    expect(shouldRunGa('logym.fit')).toBe(false);
    expect(shouldRunGa('localhost')).toBe(false);
  });
});

describe('consent storage helpers', () => {
  it('maps accepted to granted and everything else to denied', () => {
    expect(analyticsStorageFor(COOKIE_CONSENT.accepted)).toBe('granted');
    expect(analyticsStorageFor(COOKIE_CONSENT.rejected)).toBe('denied');
    expect(analyticsStorageFor(null)).toBe('denied');
  });

  it('builds Consent Mode default and update payloads', () => {
    expect(consentDefaultPayload(null)).toEqual({
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      wait_for_update: 500,
    });
    expect(consentDefaultPayload(COOKIE_CONSENT.accepted).analytics_storage).toBe('granted');
    expect(consentUpdatePayload(COOKIE_CONSENT.accepted)).toEqual({
      analytics_storage: 'granted',
    });
    expect(consentUpdatePayload(COOKIE_CONSENT.rejected)).toEqual({
      analytics_storage: 'denied',
    });
  });

  it('reads and writes the cookie consent key', () => {
    const store = new Map();
    const storage = {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => {
        store.set(key, String(value));
      },
    };

    expect(readCookieConsent(storage)).toBe(null);
    writeCookieConsent(COOKIE_CONSENT.accepted, storage);
    expect(store.get(COOKIE_CONSENT_KEY)).toBe(COOKIE_CONSENT.accepted);
    expect(readCookieConsent(storage)).toBe(COOKIE_CONSENT.accepted);
  });
});
