/**
 * Read-only QA harness. Does not change product code.
 * Writes JSON + PNGs under audit/.
 *
 * Usage: node audit/run-audit.mjs
 * Env: LOCAL_BASE (default http://127.0.0.1:3456)
 */
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire('/tmp/qa-tools/package.json');
const { chromium, firefox, webkit, request: playwrightRequest } = require('playwright');

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SCREENS = path.join(ROOT, 'screens');
const DATA = path.join(ROOT, 'data');
const LOCAL = process.env.LOCAL_BASE || 'http://127.0.0.1:3456';
const LIVE = 'https://www.logym.fit';

const VIEWPORTS = [
  { name: '360x800', width: 360, height: 800 },
  { name: '390x844', width: 390, height: 844 },
  { name: '414x896', width: 414, height: 896 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1920x1080', width: 1920, height: 1080 },
];

const SECTIONS = [
  { id: 'header', sel: 'header' },
  { id: 'hero', sel: 'main > section:nth-of-type(1)' },
  { id: 'problem', sel: 'main > section:nth-of-type(2)' },
  { id: 'solution', sel: 'main > section:nth-of-type(3)' },
  { id: 'benefits', sel: 'main > section:nth-of-type(4)' },
  { id: 'progress', sel: 'main > section:nth-of-type(5)' },
  { id: 'final-cta', sel: 'main > section:nth-of-type(6)' },
  { id: 'footer', sel: 'footer' },
];

const SECONDARY = [
  '/blog',
  '/tools',
  '/tools/1rm-calculator',
  '/privacy',
  '/terms',
  '/cookies',
  '/health',
  '/accessibility',
  '/contact',
  '/image-license',
  '/casestudy',
  '/authors/logan-myers',
  '/blog/why-gym-progress-feels-slow',
  '/does-not-exist',
];

const BROWSERS = [
  { id: 'chromium', type: chromium },
  { id: 'firefox', type: firefox },
  { id: 'webkit', type: webkit },
];

function shot(name) {
  return path.join(SCREENS, name);
}

async function settle(page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  const step = 500;
  for (let y = 0; y <= height; y += step) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
}

async function measure(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const doc = document.documentElement;
    const overflowers = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.right > vw + 1 || r.left < -1) {
        const cls = typeof el.className === 'string' ? el.className : '';
        overflowers.push({
          tag: el.tagName.toLowerCase(),
          id: el.id || '',
          cls: cls.slice(0, 120),
          left: Math.round(r.left),
          right: Math.round(r.right),
          width: Math.round(r.width),
          text: (el.innerText || '').replace(/\s+/g, ' ').slice(0, 60),
        });
      }
    }
    const h1 = document.querySelector('h1');
    const h1r = h1 ? h1.getBoundingClientRect() : null;
    const cta = document.querySelector('main button, main a');
    const ctar = cta ? cta.getBoundingClientRect() : null;
    const hidden = [];
    for (const el of document.querySelectorAll('.animate-on-scroll, [class*="animate-slide"]')) {
      const cs = getComputedStyle(el);
      if (parseFloat(cs.opacity) < 0.95) {
        hidden.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className).slice(0, 80),
          opacity: cs.opacity,
          text: (el.innerText || '').replace(/\s+/g, ' ').slice(0, 50),
        });
      }
    }
    function styleOf(sel) {
      const el = document.querySelector(sel);
      if (!el) return null;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return {
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        borderRadius: cs.borderRadius,
        border: cs.border,
        boxShadow: cs.boxShadow,
        minHeight: cs.minHeight,
        height: Math.round(r.height),
        width: Math.round(r.width),
        padding: cs.padding,
        textTransform: cs.textTransform,
        cursor: cs.cursor,
      };
    }
    const targets = [...document.querySelectorAll('a, button, input, select, textarea, summary')].map((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return null;
      return {
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('placeholder') || '').replace(/\s+/g, ' ').slice(0, 60),
        w: Math.round(r.width),
        h: Math.round(r.height),
        href: el.getAttribute('href') || '',
      };
    }).filter(Boolean);
    const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((el) => ({
      tag: el.tagName.toLowerCase(),
      text: (el.innerText || '').replace(/\s+/g, ' ').slice(0, 90),
    }));
    const stores = [...document.querySelectorAll('[aria-label*="Coming soon"]')].map((el) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        role: el.getAttribute('role'),
        label: el.getAttribute('aria-label'),
        cursor: cs.cursor,
        w: Math.round(r.width),
        h: Math.round(r.height),
        radius: cs.borderRadius,
        clickableAncestor: Boolean(el.closest('a, button')),
      };
    });
    const imgs = [...document.querySelectorAll('img')].map((img) => ({
      src: img.currentSrc || img.src,
      alt: img.alt,
      w: img.naturalWidth,
      h: img.naturalHeight,
      displayW: Math.round(img.getBoundingClientRect().width),
      displayH: Math.round(img.getBoundingClientRect().height),
      complete: img.complete,
    }));
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      overflowX: doc.scrollWidth > doc.clientWidth + 1,
      overflowers: overflowers.slice(0, 25),
      h1: h1r && { top: Math.round(h1r.top), bottom: Math.round(h1r.bottom), aboveFold: h1r.bottom < vh - 8 },
      cta: ctar && { top: Math.round(ctar.top), bottom: Math.round(ctar.bottom), aboveFold: ctar.bottom < vh - 8, text: (cta.innerText || '').slice(0, 40) },
      vh,
      hidden: hidden.slice(0, 20),
      styles: {
        h1: styleOf('h1'),
        h2: styleOf('h2'),
        body: styleOf('body'),
        heroButton: styleOf('main > section:nth-of-type(1) button'),
        field: styleOf('input[type="email"]'),
        submit: styleOf('form button[type="submit"]'),
        label: styleOf('form label'),
        navLink: styleOf('header nav a'),
        store: styleOf('[aria-label*="Coming soon"]'),
      },
      targets,
      headings,
      stores,
      imgs,
      title: document.title,
      lang: document.documentElement.lang,
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      landmarks: {
        header: document.querySelectorAll('header').length,
        main: document.querySelectorAll('main').length,
        footer: document.querySelectorAll('footer').length,
        nav: document.querySelectorAll('nav').length,
      },
    };
  });
}

async function shootSections(page, prefix) {
  const files = [];
  const full = `${prefix}-full.png`;
  await page.screenshot({ path: shot(full), fullPage: true, animations: 'disabled' });
  files.push(full);
  for (const section of SECTIONS) {
    const loc = page.locator(section.sel).first();
    if (await loc.count() === 0) continue;
    const name = `${prefix}-${section.id}.png`;
    try {
      await loc.screenshot({ path: shot(name), animations: 'disabled' });
      files.push(name);
    } catch (error) {
      files.push({ name, error: String(error).slice(0, 180) });
    }
  }
  return files;
}

async function annotate(page, selector, file, label) {
  await page.evaluate(({ selector, label }) => {
    document.querySelectorAll('[data-qa-ann]').forEach((node) => node.remove());
    const el = document.querySelector(selector);
    if (!el) return;
    el.scrollIntoView({ block: 'center', inline: 'nearest' });
    const r = el.getBoundingClientRect();
    const box = document.createElement('div');
    box.dataset.qaAnn = '1';
    Object.assign(box.style, {
      position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
      border: '3px solid #ff2d2d', zIndex: '2147483646', pointerEvents: 'none', boxSizing: 'border-box',
    });
    const tag = document.createElement('div');
    tag.dataset.qaAnn = '1';
    tag.textContent = label;
    Object.assign(tag.style, {
      position: 'fixed', left: `${Math.max(8, r.left)}px`, top: `${Math.max(8, r.top - 28)}px`,
      background: '#ff2d2d', color: '#fff', font: '700 13px/1.2 Manrope, sans-serif',
      padding: '4px 8px', zIndex: '2147483647', pointerEvents: 'none', borderRadius: '4px',
    });
    document.body.append(box, tag);
  }, { selector, label });
  await page.waitForTimeout(50);
  await page.screenshot({ path: shot(file), animations: 'disabled' });
  await page.evaluate(() => document.querySelectorAll('[data-qa-ann]').forEach((node) => node.remove()));
}

function attach(page, bucket) {
  page.on('console', (msg) => {
    if (['error', 'warning'].includes(msg.type())) {
      bucket.console.push({ type: msg.type(), text: msg.text().slice(0, 300) });
    }
  });
  page.on('pageerror', (error) => bucket.pageErrors.push(String(error).slice(0, 300)));
  page.on('response', (res) => {
    const status = res.status();
    if (status >= 400) {
      bucket.http.push({ status, url: res.url().slice(0, 200) });
    }
  });
  page.on('requestfailed', (req) => {
    bucket.failed.push({ url: req.url().slice(0, 200), error: req.failure()?.errorText || '' });
  });
}

async function openLanding(page, base) {
  const bucket = { console: [], pageErrors: [], http: [], failed: [] };
  attach(page, bucket);
  await page.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForSelector('h1', { timeout: 15000 });
  const early = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    const cs = h1 ? getComputedStyle(h1) : null;
    return { h1Opacity: cs ? cs.opacity : null, h1Transform: cs ? cs.transform : null };
  });
  await settle(page);
  return { bucket, early };
}

async function runVisual(browserId, browserType, base, targetName) {
  const out = { browser: browserId, target: targetName, viewports: [], launchError: null };
  let browser;
  try {
    browser = await browserType.launch({ headless: true });
  } catch (error) {
    out.launchError = String(error).slice(0, 500);
    return out;
  }
  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
        reducedMotion: 'no-preference',
      });
      const page = await context.newPage();
      const row = { viewport: vp.name };
      try {
        const { bucket, early } = await openLanding(page, base);
        row.early = early;
        row.network = bucket;
        row.measure = await measure(page);
        const prefix = `${targetName}-${browserId}-${vp.name}`;
        row.files = await shootSections(page, prefix);
        if (browserId === 'chromium' && (vp.name === '390x844' || vp.name === '1440x900')) {
          await page.locator('main > section:nth-of-type(1) button').hover();
          await page.screenshot({ path: shot(`${prefix}-hero-cta-hover.png`) });
          await page.locator('main > section:nth-of-type(1) button').focus();
          await page.screenshot({ path: shot(`${prefix}-hero-cta-focus.png`) });
        }
      } catch (error) {
        row.error = String(error).slice(0, 400);
      }
      out.viewports.push(row);
      await context.close();
      console.log(`visual ${targetName} ${browserId} ${vp.name} ${row.error || 'ok'}`);
    }
  } finally {
    await browser.close();
  }
  return out;
}

async function runSecondary(base) {
  const browser = await chromium.launch({ headless: true });
  const pages = [];
  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      for (const route of SECONDARY) {
        const bucket = { console: [], pageErrors: [], http: [], failed: [] };
        attach(page, bucket);
        const slug = route.replace(/^\//, '').replace(/\//g, '_') || 'home';
        const row = { route, viewport: vp.name };
        try {
          const response = await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
          row.status = response ? response.status() : null;
          await page.waitForTimeout(250);
          await settle(page);
          row.measure = await measure(page);
          const file = `local-chromium-${vp.name}-page-${slug}.png`;
          await page.screenshot({ path: shot(file), fullPage: true, animations: 'disabled' });
          row.file = file;
          row.network = {
            console: bucket.console.slice(0, 8),
            pageErrors: bucket.pageErrors.slice(0, 8),
            http: bucket.http.slice(0, 12),
          };
        } catch (error) {
          row.error = String(error).slice(0, 300);
        }
        pages.push(row);
        console.log(`page ${route} ${vp.name} ${row.status || row.error}`);
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  return pages;
}

async function runAxe(base) {
  const { AxeBuilder } = require('@axe-core/playwright');
  const browser = await chromium.launch({ headless: true });
  const results = [];
  const routes = ['/', ...SECONDARY.filter((r) => r !== '/does-not-exist')];
  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      for (const route of routes) {
        const wanted = route === '/' || ['360x800', '768x1024', '1440x900'].includes(vp.name);
        if (!wanted) continue;
        try {
          await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
          await page.waitForSelector('h1, main', { timeout: 15000 });
          await settle(page);
          const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
          results.push({
            route,
            viewport: vp.name,
            violations: report.violations.map((v) => ({
              id: v.id,
              impact: v.impact,
              help: v.help,
              nodes: v.nodes.slice(0, 5).map((n) => ({
                target: n.target,
                html: (n.html || '').slice(0, 180),
                failure: n.failureSummary?.slice(0, 240),
              })),
              count: v.nodes.length,
            })),
            incomplete: report.incomplete.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length })),
          });
          console.log(`axe ${route} ${vp.name} violations=${report.violations.length}`);
        } catch (error) {
          results.push({ route, viewport: vp.name, error: String(error).slice(0, 300) });
        }
      }
      await context.close();
    }
    for (const engine of [{ id: 'firefox', type: firefox }, { id: 'webkit', type: webkit }]) {
      let b;
      try {
        b = await engine.type.launch({ headless: true });
      } catch (error) {
        results.push({ browser: engine.id, error: String(error).slice(0, 300) });
        continue;
      }
      const context = await b.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      try {
        await page.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
        await settle(page);
        const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
        results.push({
          browser: engine.id,
          route: '/',
          viewport: '390x844',
          violations: report.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length, help: v.help })),
        });
      } catch (error) {
        results.push({ browser: engine.id, error: String(error).slice(0, 300) });
      }
      await b.close();
    }
  } finally {
    await browser.close();
  }
  return results;
}

async function runFunctional(base) {
  const browser = await chromium.launch({ headless: true });
  const out = {};
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const bucket = { console: [], pageErrors: [], http: [], failed: [] };
  attach(page, bucket);

  await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await settle(page);

  const header = await page.evaluate(() => {
    const el = document.querySelector('header');
    const before = el.getBoundingClientRect().top;
    window.scrollTo(0, 900);
    const after = el.getBoundingClientRect().top;
    return { before, after, position: getComputedStyle(el).position };
  });
  out.stickyHeader = header;

  await page.keyboard.press('Tab');
  out.skipLink = await page.evaluate(() => {
    const el = document.activeElement;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      text: (el.innerText || '').slice(0, 40),
      href: el.getAttribute('href'),
      top: Math.round(r.top),
      visible: r.top >= 0 && r.bottom <= window.innerHeight && parseFloat(cs.opacity) > 0.5,
      outline: cs.outlineStyle,
    };
  });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  out.afterSkip = await page.evaluate(() => ({
    hash: location.hash,
    active: document.activeElement?.id || document.activeElement?.tagName,
    scrollY: Math.round(window.scrollY),
  }));

  const focusChain = [];
  await page.evaluate(() => window.scrollTo(0, 0));
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    focusChain.push(await page.evaluate(() => {
      const el = document.activeElement;
      const cs = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').slice(0, 40),
        outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor}`,
      };
    }));
  }
  out.focusChain = focusChain;

  const badge = page.locator('[aria-label="Coming soon on the App Store"]');
  const urlBefore = page.url();
  await badge.click({ force: true });
  out.storeClick = { urlBefore, urlAfter: page.url(), tag: await badge.evaluate((el) => el.tagName) };

  await page.screenshot({ path: shot('annotated-prep-stores.png') });
  await annotate(page, '[aria-label="Coming soon on the App Store"]', 'annotated-store-badges-not-links.png', 'Looks like a button. Not a link.');

  await page.locator('main > section:nth-of-type(1) button').click();
  await page.waitForSelector('[role="dialog"]');
  out.dialog = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"]');
    const active = document.activeElement;
    return {
      labelled: d?.getAttribute('aria-labelledby'),
      modal: d?.getAttribute('aria-modal'),
      active: active?.tagName.toLowerCase() + ':' + (active?.getAttribute('type') || active?.innerText || '').slice(0, 30),
    };
  });
  await page.screenshot({ path: shot('local-chromium-1280x800-dialog.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  out.dialogClosed = await page.locator('[role="dialog"]').count() === 0;
  out.focusReturned = await page.evaluate(() => (document.activeElement?.innerText || '').slice(0, 40));

  await page.locator('main > section:nth-of-type(1) button').click();
  await page.waitForSelector('[role="dialog"]');
  const dialogForm = page.locator('[role="dialog"] form');
  await dialogForm.locator('input[type="email"]').fill('');
  await dialogForm.locator('button[type="submit"]').click();
  out.dialogEmpty = await page.locator('[role="dialog"] [role="alert"]').innerText().catch(() => null);
  await page.screenshot({ path: shot('local-chromium-1280x800-dialog-invalid-empty.png') });
  await dialogForm.locator('input[type="email"]').fill('not-an-email');
  await dialogForm.locator('button[type="submit"]').click();
  out.dialogInvalid = await page.locator('[role="dialog"] [role="alert"]').innerText().catch(() => null);
  await page.screenshot({ path: shot('local-chromium-1280x800-dialog-invalid.png') });
  await dialogForm.locator('input[type="email"]').fill('ok@example.com');
  await dialogForm.locator('button[type="submit"]').click();
  await page.waitForTimeout(300);
  out.dialogSuccess = await page.locator('[role="dialog"] [role="status"]').innerText().catch(() => null);
  await page.screenshot({ path: shot('local-chromium-1280x800-dialog-success.png') });
  await page.keyboard.press('Escape');

  const footerForm = page.locator('main > section:nth-of-type(6) form');
  await footerForm.scrollIntoViewIfNeeded();
  await footerForm.locator('input[type="email"]').fill('bad@example.com');
  await footerForm.locator('button[type="submit"]').click();
  out.footerServerInvalid = await page.locator('main > section:nth-of-type(6) [role="alert"]').innerText().catch(() => null);
  await page.screenshot({ path: shot('local-chromium-1280x800-form-server-invalid.png') });

  await footerForm.locator('input[type="email"]').fill('fail@example.com');
  await footerForm.locator('button[type="submit"]').click();
  await page.waitForTimeout(300);
  out.footerError = await page.locator('main > section:nth-of-type(6) [role="alert"]').innerText().catch(() => null);
  await page.screenshot({ path: shot('local-chromium-1280x800-form-error.png') });

  await annotate(page, 'main > section:nth-of-type(5)', 'annotated-progress-bar-no-label.png', '80% bar, no heading or name');

  const posts = [];
  const slowPage = await context.newPage();
  await slowPage.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await settle(slowPage);
  const reqs = [];
  slowPage.on('request', (req) => {
    if (req.url().includes('/waitlist')) reqs.push({ t: Date.now(), post: req.postData() });
  });
  const slowForm = slowPage.locator('main > section:nth-of-type(6) form');
  await slowForm.scrollIntoViewIfNeeded();
  await slowForm.locator('input[type="email"]').fill('slow@example.com');
  await slowForm.locator('button[type="submit"]').dblclick();
  await slowPage.waitForTimeout(1800);
  out.doubleSubmit = { requests: reqs.length, payloads: reqs.map((r) => r.post) };
  out.doubleButtonText = await slowForm.locator('button[type="submit"]').innerText().catch(() => 'gone');
  await slowPage.keyboard.press('Enter');
  await slowPage.waitForTimeout(200);
  out.afterSuccessEnter = await slowPage.locator('main > section:nth-of-type(6) [role="status"]').count();

  const keyPage = await context.newPage();
  await keyPage.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await settle(keyPage);
  const keyForm = keyPage.locator('main > section:nth-of-type(6) form');
  await keyForm.scrollIntoViewIfNeeded();
  await keyForm.locator('input[type="email"]').focus();
  await keyPage.keyboard.type('typed@example.com');
  await keyPage.keyboard.press('Enter');
  await keyPage.waitForTimeout(400);
  out.keyboardSubmit = await keyPage.locator('main > section:nth-of-type(6) [role="status"]').innerText().catch(() => null);

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mpage = await mobile.newPage();
  await mpage.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await settle(mpage);
  out.mobileHeader = await mpage.evaluate(() => {
    const header = document.querySelector('header');
    const r = header.getBoundingClientRect();
    return {
      headerRight: Math.round(r.right),
      vw: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      links: [...header.querySelectorAll('a')].map((a) => ({
        text: a.innerText.trim(),
        w: Math.round(a.getBoundingClientRect().width),
        h: Math.round(a.getBoundingClientRect().height),
        right: Math.round(a.getBoundingClientRect().right),
      })),
    };
  });
  await mpage.screenshot({ path: shot('local-chromium-390x844-header-closeup.png'), clip: { x: 0, y: 0, width: 390, height: 80 } });
  await annotate(mpage, 'header', 'annotated-header-390.png', 'Header at 390px');

  const reduced = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
  });
  const rpage = await reduced.newPage();
  await rpage.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await rpage.waitForTimeout(500);
  out.reducedMotion = await rpage.evaluate(() => {
    const h1 = document.querySelector('h1');
    const video = document.querySelector('video');
    return {
      h1Opacity: h1 ? getComputedStyle(h1).opacity : null,
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      videoPaused: video ? video.paused : null,
    };
  });
  await rpage.screenshot({ path: shot('local-chromium-1280x800-reduced-motion-hero.png') });

  try {
    const tool = await context.newPage();
    await tool.goto(base + '/tools/1rm-calculator', { waitUntil: 'domcontentloaded' });
    const calc = tool.locator('form').filter({ has: tool.locator('input[inputmode="decimal"]') });
    await calc.locator('input[inputmode="decimal"]').fill('100');
    await calc.locator('input[inputmode="numeric"]').fill('5');
    await calc.locator('button[type="submit"]').click();
    out.oneRm = await tool.locator('[class*="result"]').innerText();
    await tool.screenshot({ path: shot('local-chromium-1280x800-tool-1rm.png'), fullPage: false });
    await calc.locator('input[inputmode="numeric"]').fill('0');
    await calc.locator('button[type="submit"]').click();
    out.oneRmInvalid = await tool.locator('[role="alert"]').innerText().catch(() => null);
  } catch (error) {
    out.oneRmError = String(error).slice(0, 400);
  }

  const links = new Map();
  for (const route of ['/', '/blog', '/tools', '/privacy', '/contact', '/casestudy']) {
    const p = await context.newPage();
    await p.goto(base + route, { waitUntil: 'domcontentloaded' });
    const found = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')));
    for (const href of found) links.set(href, route);
    await p.close();
  }
  out.links = [];
  for (const [href, from] of links) {
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) {
      out.links.push({ href, from, kind: 'non-http' });
      continue;
    }
    const url = href.startsWith('http') ? href : base + href;
    try {
      const res = await page.request.get(url, { maxRedirects: 5, timeout: 20000 });
      out.links.push({ href, from, status: res.status(), final: res.url() });
    } catch (error) {
      out.links.push({ href, from, error: String(error).slice(0, 160) });
    }
  }

  out.bucket = bucket;
  await browser.close();
  return out;
}

async function runLiveChecks() {
  const api = await playwrightRequest.newContext();
  const checks = [];
  const urls = [
    'https://logym.fit/',
    'https://www.logym.fit/',
    'http://logym.fit/',
    'http://www.logym.fit/',
    'https://www.logym.fit/robots.txt',
    'https://www.logym.fit/sitemap.xml',
    'https://www.logym.fit/manifest.webmanifest',
    'https://www.logym.fit/site.webmanifest',
    'https://www.logym.fit/favicon.ico',
    'https://www.logym.fit/og-default.png',
    'https://www.logym.fit/apple-touch-icon.png',
    'https://logym.fit/blog',
  ];
  for (const url of urls) {
    try {
      const res = await api.get(url, { maxRedirects: 0, timeout: 20000 });
      const headers = res.headers();
      checks.push({
        url,
        status: res.status(),
        location: headers.location || headers.Location || '',
        contentType: headers['content-type'] || '',
        robots: headers['x-robots-tag'] || '',
        cache: headers['cache-control'] || '',
      });
    } catch (error) {
      checks.push({ url, error: String(error).slice(0, 200) });
    }
  }
  const home = await api.get('https://www.logym.fit/', { timeout: 20000 });
  const html = await home.text();
  const meta = {
    status: home.status(),
    canonical: (html.match(/rel="canonical" href="([^"]+)"/) || [])[1] || '',
    description: (html.match(/name="description" content="([^"]+)"/) || [])[1] || '',
    ogTitle: (html.match(/property="og:title" content="([^"]+)"/) || [])[1] || '',
    ogImage: (html.match(/property="og:image" content="([^"]+)"/) || [])[1] || '',
    twitterCard: (html.match(/name="twitter:card" content="([^"]+)"/) || [])[1] || '',
    theme: (html.match(/name="theme-color" content="([^"]+)"/) || [])[1] || '',
    geistMention: html.includes('Geist'),
    gaSnippet: html.includes('G-LFJXE5CEGF') || html.includes('googletagmanager'),
    consentUi: /cookie consent|accept analytics|reject/i.test(html),
  };
  const robots = await (await api.get('https://www.logym.fit/robots.txt')).text();
  const sitemap = await (await api.get('https://www.logym.fit/sitemap.xml')).text();
  await api.dispose();
  return { checks, meta, robots: robots.slice(0, 800), sitemapCount: (sitemap.match(/<loc>/g) || []).length, sitemapHead: sitemap.slice(0, 500) };
}

async function runLiveFormGuard() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const posts = [];
  await page.route('**/*waitlist*', (route) => {
    posts.push(route.request().url());
    route.abort();
  });
  await page.goto(LIVE + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await settle(page);
  const form = page.locator('main > section:nth-of-type(6) form');
  await form.scrollIntoViewIfNeeded();
  await form.locator('input[type="email"]').fill('');
  await form.locator('button[type="submit"]').click();
  const empty = await page.locator('[role="alert"]').innerText().catch(() => null);
  await form.locator('input[type="email"]').fill('not-an-email');
  await form.locator('button[type="submit"]').click();
  const invalid = await page.locator('[role="alert"]').innerText().catch(() => null);
  await page.screenshot({ path: shot('live-chromium-1280x800-form-invalid.png') });
  await form.locator('input[type="email"]').fill('qa-audit-do-not-deliver@example.com');
  await form.locator('button[type="submit"]').click();
  await page.waitForTimeout(500);
  const after = await page.locator('[role="alert"]').innerText().catch(() => null);
  await browser.close();
  return { empty, invalid, afterAbort: after, waitlistRequestsAborted: posts };
}

async function main() {
  await mkdir(SCREENS, { recursive: true });
  await mkdir(DATA, { recursive: true });
  const only = process.argv[2];
  if (only === 'functional') {
    const functional = await runFunctional(LOCAL);
    await writeFile(path.join(DATA, 'functional.json'), JSON.stringify(functional, null, 2));
    const liveForm = await runLiveFormGuard();
    await writeFile(path.join(DATA, 'live-form.json'), JSON.stringify(liveForm, null, 2));
    console.log('FUNCTIONAL COMPLETE');
    return;
  }
  const summary = { started: new Date().toISOString(), local: LOCAL };

  summary.liveMeta = await runLiveChecks();
  await writeFile(path.join(DATA, 'live-meta.json'), JSON.stringify(summary.liveMeta, null, 2));
  console.log('live meta saved');

  summary.visual = [];
  for (const engine of BROWSERS) {
    summary.visual.push(await runVisual(engine.id, engine.type, LOCAL, 'local'));
    await writeFile(path.join(DATA, `visual-local-${engine.id}.json`), JSON.stringify(summary.visual.at(-1), null, 2));
  }
  summary.visual.push(await runVisual('chromium', chromium, LIVE, 'live'));
  await writeFile(path.join(DATA, 'visual-live-chromium.json'), JSON.stringify(summary.visual.at(-1), null, 2));

  summary.secondary = await runSecondary(LOCAL);
  await writeFile(path.join(DATA, 'secondary.json'), JSON.stringify(summary.secondary, null, 2));

  summary.axe = await runAxe(LOCAL);
  await writeFile(path.join(DATA, 'axe.json'), JSON.stringify(summary.axe, null, 2));

  summary.functional = await runFunctional(LOCAL);
  await writeFile(path.join(DATA, 'functional.json'), JSON.stringify(summary.functional, null, 2));

  summary.liveForm = await runLiveFormGuard();
  await writeFile(path.join(DATA, 'live-form.json'), JSON.stringify(summary.liveForm, null, 2));

  summary.finished = new Date().toISOString();
  await writeFile(path.join(DATA, 'summary-stamp.json'), JSON.stringify({ started: summary.started, finished: summary.finished }, null, 2));
  console.log('AUDIT DATA COMPLETE', summary.started, summary.finished);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
