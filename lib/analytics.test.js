import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  GA_MEASUREMENT_ID,
  analyticsStorageFor,
  clearAnalyticsCookies,
  consentDefaultPayload,
  consentUpdatePayload,
  readCookieConsent,
  shouldIncludeGaSnippet,
  shouldRunGa,
  syncGoogleAnalytics,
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

describe('syncGoogleAnalytics', () => {
  function fakeBrowser(hostname = 'www.logym.fit') {
    const scripts = [];
    return {
      scripts,
      win: { location: { hostname } },
      doc: {
        createElement: () => ({}),
        head: { appendChild: (node) => scripts.push(node) },
      },
    };
  }
  const disableFlag = `ga-disable-${GA_MEASUREMENT_ID}`;

  it.each([null, COOKIE_CONSENT.rejected])('requests nothing when consent is %s', (consent) => {
    const { win, doc, scripts } = fakeBrowser();
    syncGoogleAnalytics(consent, win, doc);
    expect(scripts).toHaveLength(0);
    expect(win.gtag).toBeUndefined();
    expect(win[disableFlag]).toBe(true);
  });

  it('loads the Google script once after accept, with analytics granted', () => {
    const { win, doc, scripts } = fakeBrowser();
    syncGoogleAnalytics(null, win, doc);
    syncGoogleAnalytics(COOKIE_CONSENT.accepted, win, doc);
    syncGoogleAnalytics(COOKIE_CONSENT.accepted, win, doc);

    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toBe(
      `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`,
    );
    expect(Array.from(win.dataLayer[0])).toEqual([
      'consent',
      'default',
      consentDefaultPayload(COOKIE_CONSENT.accepted),
    ]);
    expect(win[disableFlag]).toBe(false);
  });

  it('disables sending on withdrawal and re-enables without a second script', () => {
    const { win, doc, scripts } = fakeBrowser();
    syncGoogleAnalytics(COOKIE_CONSENT.accepted, win, doc);
    syncGoogleAnalytics(COOKIE_CONSENT.rejected, win, doc);
    expect(win[disableFlag]).toBe(true);
    syncGoogleAnalytics(COOKIE_CONSENT.accepted, win, doc);
    expect(win[disableFlag]).toBe(false);
    expect(scripts).toHaveLength(1);
  });

  it('never loads off the production host', () => {
    const { win, doc, scripts } = fakeBrowser('localhost');
    syncGoogleAnalytics(COOKIE_CONSENT.accepted, win, doc);
    expect(scripts).toHaveLength(0);
  });
});

describe('clearAnalyticsCookies', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('expires GA cookies on the parent domain and leaves others alone', () => {
    const writes = [];
    vi.stubGlobal('window', { location: { hostname: 'www.logym.fit' } });
    vi.stubGlobal('document', {
      get cookie() {
        return '_ga=1; _ga_LFJXE5CEGF=2; other=3';
      },
      set cookie(value) {
        writes.push(value);
      },
    });

    clearAnalyticsCookies();

    expect(writes).toContain('_ga=; Max-Age=0; path=/; domain=.logym.fit');
    expect(writes).toContain('_ga_LFJXE5CEGF=; Max-Age=0; path=/; domain=.logym.fit');
    expect(writes.some((value) => value.startsWith('other'))).toBe(false);
  });
});
