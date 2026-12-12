# LoGym marketing site — QA audit

**Product:** LoGym one-page landing site (English), Android/iOS “Coming soon”.
**Live:** https://logym.fit (308 to https://www.logym.fit) and https://www.logym.fit.
**Source:** `refaelBZ/Logym-One-Pager`, branch `main` at audit time. Local production build served at `http://127.0.0.1:3456` (`next build` + `next start`).
**Design reference:** Figma file `MDyGEBht2xTwTlJOXWJ5yB`, page “v2 Components” (`2113:32`). Button/Primary `2114:877`. Form/Field `2115:1059` (default `2115:963`, error `2115:970`). Exports in `audit/figma/`.
**Date:** 4 December 2026.
**Scope:** audit only. No product code was changed.

## Executive summary

**Overall score: 72 / 100.**

The marketing site is fast, structurally sound, and clean under automated accessibility checks. Lighthouse on the live homepage is 99 (mobile) and 100 (desktop) for performance, with accessibility, best practices, and SEO at 100. axe-core reported **0 violations across 49 runs**. Internal links in the crawled set return 200. The hero headline and primary call to action sit above the fold at every required viewport. The waitlist form validates, reports success and failure, ignores a double click, and submits from the keyboard. Focus rings are visible. `prefers-reduced-motion` is honored.

The score is not a Lighthouse average. Six issues are high severity because they affect trust, the first screen, or basic mobile layout:

1. Hero body copy drops to about **2.3:1** against a bright frame of the background video. White headline text on the same frame is about **3.4:1**.
2. Google Analytics 4 loads on `www.logym.fit` with the page. The privacy policy says analytics are not loaded until consent, and that the choice can be changed on the cookie page. There is no consent control. `COOKIE_CONSENT_KEY` is unused.
3. Contact, privacy, and terms publish `[OPERATOR LEGAL NAME / ADDRESS – TO BE ADDED]`. Contact tells visitors the owner still needs to create the mailboxes and points at `LEGAL-TODO`.
4. “Coming soon” App Store and Google Play badges use the same height, radius, and glass chrome as buttons. They are non-interactive `div`s. A click does nothing.
5. At 360, 390, and 414px the page can scroll sideways by **10px** on first paint in Chromium, Firefox, and WebKit, until the benefit rows finish their slide-in.
6. The hero video shows a “Veo” watermark at the bottom right of the 1920×1080 frame.

| Area | Weight | Score | Why |
| --- | ---: | ---: | --- |
| Layout | 15 | 11 | Above-the-fold hero is solid. Phone widths scroll sideways by 10px before animation. Footer separators wrap onto the next row. |
| Visual consistency | 15 | 11 | Tokens mostly match Figma. CTA is a 16px rounded rectangle, not the Figma pill. Veo watermark. Benefit 3 pairs a clock with a “see and feel” title. |
| Functionality | 15 | 13 | Links, anchors, form, sticky header, skip link, and reduced motion work. Store badges and case-study arrow keys do not. |
| Accessibility | 20 | 14 | axe clean, labels, landmarks, 44px header targets, visible focus. Hero text over the video fails AA on bright frames. Dialog focuses Close first. |
| Performance | 15 | 15 | Live lab scores 99–100. LCP 0.9s mobile, CLS 0. Image bytes can still shrink. |
| Content and trust | 20 | 8 | Consent contradiction, legal placeholders, Geist named instead of Manrope/Space Grotesk, hardcoded “100+”, “single click” over an email field. |

**72 = 11 + 11 + 13 + 14 + 15 + 8.**

## How this was tested

- Playwright (Chromium, Firefox, WebKit) from `/tmp/qa-tools`, not added to the product `package.json`.
- Viewports: 360×800, 390×844, 414×896, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080. Extra check at 320×700 for the site header.
- Every landing section was captured at every viewport in Chromium (local and live) and in Firefox and WebKit (local). Secondary routes were captured in Chromium at all eight viewports.
- axe-core (`@axe-core/playwright`) with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`.
- Lighthouse  via the Playwright Chromium binary, mobile and desktop, live and local. Lab metrics only. No field INP or CrUX sample.
- Waitlist on the local build was pointed at `http://127.0.0.1:3999/waitlist` (`audit/mock-waitlist.mjs`). Production received no completed signup. One valid-looking address was intercepted and aborted before delivery. Empty and invalid production submits were confirmed to stay on the client.
- Local and live landing CSS hashes match (`86112b4eb0bc8981`, `a1ea547075dbe308`). Visual findings apply to production.

Screenshot names: `audit/screens/{local|live}-{chromium|firefox|webkit}-{width}x{height}-{section|page-slug}.png`. Annotated crops are named `annotated-*.png` and `crop-hero-1920-br.png`.

Section screenshots include the fixed header composited over the section. That overlap is a capture artifact. Full-page and hero shots show the header in its real place at the top.

## What passed

- No horizontal overflow after entrance animations settle, on all three engines, at all eight viewports.
- Hero `h1` and “Get early access” are inside the first viewport at all eight sizes (measured bounding boxes).
- Header links and the primary CTA are at least 44px tall. Email fields are 48px.
- Skip link: from scroll 0, Tab then Enter leaves `scrollY` at 0 and moves focus to `#main`. The link is visible on focus (`top: 16px`, solid outline).
- Landing header is `position: fixed` and stays put after scrolling. Site pages use a sticky header and show “Get early access”.
- Dialog is `role="dialog"` / `aria-modal`, labelled, closes on Escape, and returns focus to “Get early access”.
- Form: empty and `not-an-email` show “Enter a valid email address.” and do not POST. Mock success replaces the form with “You're on the list.” Server 400 (`bad@`) shows the invalid message. Server 500 (`fail@`) shows “Couldn't send that. Try again.” Enter in the footer field submits. Two rapid clicks on a slow response produced one POST.
- 1RM calculator: 100 kg × 5 reps → Epley 116.7, Brzycki 112.5, average 114.6 kg, with the percentage table. Reps 0 shows “Enter a whole number of reps from 1 to 12.”
- 70 internal links sampled from `/`, `/blog`, `/tools`, `/privacy`, `/contact`, and `/casestudy`: 0 failures. `mailto:` links are present for support and privacy.
- Reduced motion: headline opacity is 1 immediately, `scroll-behavior` is `auto`, the hero video is paused.
- Token contrast on flat surfaces passes AA: `#A5ADA2` on `#090B09` is 8.56:1, `#C9D1C6` on `#090B09` is 12.62:1, `#F4F7F1` on `#090B09` is 18.26:1, `#101708` on `#BDFF32` is 15.25:1, `#FF6B5C` on `#090B09` is 7.06:1.
- `https://logym.fit` and `http://www.logym.fit` 308 to `https://www.logym.fit`. `robots.txt` allows all and points at the sitemap (68 URLs). Favicon, apple-touch icon, OG image, `/manifest.webmanifest`, and `/site.webmanifest` return 200. `lang="en"`. Theme color `#090B09`.
- Console on the landing page: CSS preload warnings only. The only 404 in the crawl was the intentional `/does-not-exist`.
- Local Lighthouse SEO 69 is the `X-Robots-Tag: noindex` that `next.config.mjs` sets for any host other than `www.logym.fit`. It is not a production defect. Live SEO is 100.

## Findings

| ID | Severity | Area | Viewport / browser | Description | Steps to reproduce | Expected vs actual | Screenshot | Recommended fix |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| QA-01 | High | Accessibility | 390×844 Chromium; also 360. Bright video frames. | Hero subtitle fails WCAG 1.4.3 on a bright frame. Headline is at the large-text floor. | Open `/` at 390×844. Wait until the yellow workout-plan frame is behind the headline (`object-position: 70% center` below 768px). Sample pixels beside the type. | Body text ≥ 4.5:1 and large text ≥ 3:1 on every frame. Actual background about `#858A56`. `#C9D1C6` subtitle ≈ **2.32:1**. `#F4F7F1` headline ≈ **3.36:1**. Lime accent ≈ **3.0:1**. Dark frames pass (~12:1). The video loops, so failing frames are part of the page. | `annotated-store-badges-390.png`, `local-chromium-390x844-hero.png` | `app/components/Hero/style.module.scss` `.overlay` is `rgba($background-color, 0.7)` (line 26). `.bgVideo` uses `object-position: 70% center` under `$bp-md` (line 199). `.subtitle` is `$color-text-muted` (line 83); the comment above it already records a 3.5:1 failure for the previous muted token. Raise the scrim, or put the copy on a solid panel, and keep the bright paper out from under the type. |
| QA-02 | High | Trust / privacy | Live `www.logym.fit`, all viewports | Analytics load without consent while the privacy policy says they do not. | View source on https://www.logym.fit. Search for `gtag`. Open `/privacy` and `/cookies`. | Policy: “Analytics are not loaded until you consent. You can change your choice anytime on the Cookie Policy page.” Actual: `GoogleAnalytics` injects gtag when `NODE_ENV=production` and the hostname is `www.logym.fit`. Cookie page section 3 says the snippet “loads with the page.” No banner, no toggle. `COOKIE_CONSENT_KEY` in `lib/legal.js` is never read. | `local-chromium-1440x900-page-privacy.png`, `local-chromium-1440x900-page-cookies.png` | Either gate `app/components/GoogleAnalytics/index.jsx` on a real choice stored under `logym_cookie_consent`, and add that control on `app/(site)/cookies/page.jsx`, or rewrite the privacy paragraph so it matches the cookie page. Do not leave both statements live. |
| QA-03 | High | Content / legal | All viewports, `/contact`, `/privacy`, `/terms` | Draft legal identity is published as if it were the operator. | Open `/contact`. Read the Support paragraph and the operator line. Repeat on `/privacy` and `/terms`. | A named operator and monitored mailboxes. Actual text includes `[OPERATOR LEGAL NAME / ADDRESS – TO BE ADDED]` and “The owner still needs to create and monitor these addresses (see LEGAL-TODO).” Privacy also says the API host is “to be confirmed in LEGAL-TODO” and names `MONGO_URI`. `DRAFT_NOTICE` states the documents are drafts. | `local-chromium-360x800-page-contact.png` | `lib/legal.js` `OPERATOR_PLACEHOLDER`. `app/(site)/contact/page.jsx` lines 29–31. `app/(site)/privacy/page.jsx` around the hosting paragraph. Remove internal task names from the rendered page. Publish a real operator, or take the pages down until counsel fills them. |
| QA-04 | High | Affordance | All viewports. Worst at ≤768 where each badge is full width and 52px tall. Chromium, Firefox, WebKit. | Store badges look like buttons and do nothing. | Open `/`. Click “App Store” and “Google Play” under “COMING SOON”. | A disabled control with `aria-disabled`, or plain text that does not use button chrome. Actual: `div.store` with `role="img"`, height 52px, radius 16px, glass fill, bold label, Apple and Play marks. Cursor is the default arrow. URL does not change. Widths: 320px at 360, 350px at 390, 374px at 414, 550px at 768, about 133–149px side by side on desktop. | `annotated-store-badges-390.png`, `local-chromium-360x800-hero.png`, `local-chromium-768x1024-hero.png`, `local-chromium-1440x900-hero.png` | `app/components/Hero/index.jsx` lines 82–88 and `.store` in `Hero/style.module.scss` line 139. Render them as text, or as `<button disabled>` using the existing disabled treatment in `button-premium` (no glow, `cursor: not-allowed`). Do not reuse the 52px glass button silhouette for a non-control. |
| QA-05 | High | Layout | 360×800, 390×844, 414×896. Chromium, Firefox, and WebKit. Not reproduced at 768 and up. | First paint scrolls sideways by 10px. | Load `/` at 360×800. Before scrolling the benefit rows into view, compare `documentElement.scrollWidth` and `clientWidth`. Scroll horizontally. | `scrollWidth === clientWidth` on first paint. Actual: `scrollWidth = clientWidth + 10` on all three engines. After a slow scroll lets `.animate-in` land, overflow returns to 0. `prefers-reduced-motion` does not overflow. | `annotated-horizontal-scroll-360.png`, `local-webkit-360x800-overflow-check.png` | `.animate-slide-left` / `.animate-slide-right` in `styles/_mixins.scss` (`animate-slide-prepare`, line 333) start at `translateX(±30px)`. Benefit rows apply those classes in `BenefitsSection/index.jsx` lines 33 and 37. A transformed box still extends the scrollable overflow. Set `overflow-x: clip` on `body`, or animate with a transform that does not extend scroll width (opacity only, or a transform inside a container that clips). |
| QA-06 | High | Brand | 1920×1080 hero, bottom right. Visible in the video asset itself. | Hero video carries a “Veo” generator watermark. | Open `/` at 1920×1080. Look at the bottom-right of the video, or open `public/HeroVid.webm`. | A clean brand plate. Actual: the word “Veo” is burned into the footage. It is easy to miss at 1440 and obvious at 1920. | `crop-hero-1920-br.png`, `local-chromium-1920x1080-hero.png` | Re-export `public/HeroVid.webm` (and confirm the poster `public/Hero.webp`) without the watermark, or crop the frame so the mark is outside `object-fit: cover`. |
| QA-07 | Medium | Layout | 360×800 and other widths where the footer wraps. Chromium. | Footer separators sit at the start of the next line. | Open `/` or `/contact` at 360px. Let the legal link row wrap. | A separator only between items on the same line. Actual: `li + li::before` is a 1×12px bar with horizontal margin, and it stays with the wrapped item, so a bar leads the second row. | `local-chromium-360x800-footer.png`, `local-chromium-360x800-page-contact.png` | `app/components/Footer/style.module.scss` lines 41–47. Use `gap` on the list and drop the pseudo-element, or hide the bar when the item is at the start of a flex line. |
| QA-08 | Medium | Content / semantics | All viewports, between benefits and the final CTA. | An 80% lime bar has no label and no heading. | Scroll to the band between “Why Logym?” and “Ready to Start?”. | A labelled progress indicator, or a decorative shape that does not read as a meter. Actual: `ProgressSection` renders `ProgressBar` at `percent={80}` inside a `<section>` with no heading. The bar is `aria-hidden`, so assistive tech skips it, but sighted users see a completion meter stuck at 80%. | `local-chromium-360x800-progress.png`, `local-chromium-1440x900-progress.png` | `app/components/ProgressSection/index.jsx` line 31 and `ProgressBar/index.jsx`. Remove it, or give the section a heading and an honest value. A fixed 80% reads as a loading or completeness claim. |
| QA-09 | Medium | Content | All viewports, final CTA. | “A single click” describes an email form. | Read the paragraph under “Ready to Start?”. | Copy that matches the control: type an email, then submit. Actual: “The path to real progress starts with a single click. No payment, no commitment. Just results.” The control is an email field plus “Get early access”. | `local-chromium-1440x900-finalcta.png`, `local-chromium-360x800-finalcta.png` | `app/components/FinalCTA/index.jsx` line 18. Say that early access starts with an email address. |
| QA-10 | Medium | Content | All viewports, third benefit. | Title, icon, and body disagree. | Read the third row in “Why Logym?”. | Icon, title, and sentence about the same idea. Actual title: “Results You Can See & Feel”. Icon: `FiClock`. Body: “Save precious time on logging…”. The first row is an eye (“Clarity & Focus”). The second is a trend chart (“Data-Driven Motivation”). | `local-chromium-1440x900-benefits.png`, `local-chromium-360x800-benefits.png` | `app/components/BenefitsSection/index.jsx` lines 17–21. Rename the row to time saved, or swap in an icon that matches “see and feel”. |
| QA-11 | Medium | Content | All viewports, under the hero CTA and repeated in the hero proof line. | “Join 100+ lifters” is a hardcoded round number. | Read the line under “Get early access”. | A count that tracks the waitlist, or no count. Actual: `WAITLIST_COUNT = 100` with a comment in source that it must be updated by hand. | `local-chromium-390x844-hero.png` | `lib/site.js` lines 20–21. Remove the claim until it is fed by the waitlist, or show a number the API returns. |
| QA-12 | Medium | Content | `/privacy`, `/cookies` | Policies name the wrong typeface. | Open either page and search for “Geist”. | Manrope (body) and Space Grotesk (display), self-hosted via `next/font` in `app/layout.js`. Actual: both policies say the site uses Geist. The self-hosting claim is true; the family name is not. | `local-chromium-1440x900-page-privacy.png`, `local-chromium-1440x900-page-cookies.png` | `app/(site)/privacy/page.jsx` line 94. `app/(site)/cookies/page.jsx` lines 81–84. |
| QA-13 | Medium | IA / accessibility | `/casestudy`, all viewports | A Hebrew case study is in the English sitemap, with reversed arrow keys and no site chrome. | Open `/casestudy`. Tab to the gallery and press ArrowRight. View `sitemap.xml`. | English UI consistent with the rest of the site, or the URL left out of the sitemap and out of discovery. Actual: `robots: { index: false, follow: false }` but `app/sitemap.js` still lists `/casestudy`. Body copy is Hebrew. Lightbox labels are Hebrew. `ArrowRight` calls `prevImage` and `ArrowLeft` calls `nextImage` (`CaseStudy/index.jsx` lines 50–51). No site header or footer. The accessibility page already says the case study needs English labels. | `local-chromium-360x800-page-casestudy.png`, `local-chromium-1440x900-page-casestudy.png` | Remove the URL from `app/sitemap.js` line 24 until the page is English and uses the site header. Swap the key handlers. The page pitches “SaaS Launchpad”, which is not the workout-logging product. |
| QA-14 | Medium | UX | All viewports, unknown URLs | The 404 is the default Next.js white page. | Open `/does-not-exist`. | The dark Logym shell, a short explanation, and a link home. Actual: unbranded white page, no header, no footer, default Next.js copy. | `local-chromium-360x800-page-does-not-exist.png` | Add `app/not-found.jsx` using `SiteHeader` and `Footer`. |
| QA-15 | Medium | Affordance | `/blog`, `/tools`, all viewports | Cards look clickable. Only the title is a link. | Open `/tools` or `/blog`. Click the card padding, the description, or the border. Then click the title. | The whole card is one link, or the title is the only thing that looks like a link (underline, no card chrome). Actual: bordered, shadowed cards; the `<a>` is only the heading, with no underline until hover. | `local-chromium-1440x900-page-tools.png`, `local-chromium-360x800-page-blog.png` | Wrap each card in the link in `app/tools/tools.module.scss` / the blog card styles, or flatten the card so it does not read as a hit target. |
| QA-16 | Medium | Visual vs Figma | All viewports, primary CTA | Button geometry does not match Button/Primary `2114:877`. | Compare “Get early access” with `audit/figma/button-primary.png`. | Figma: 52px pill (fully rounded), Manrope Bold 14/20, fill `#BDFF32`, label `#101708`, shadow `0 6px 20 #BDFF3347`. Actual: height 52, colors and glow match, radius is `$radius-lg` (16px), font is 16px/700. | `local-chromium-390x844-hero-cta-focus.png`, `audit/figma/button-primary.png` | `styles/_mixins.scss` `button-premium` (line 165), used by `Button/style.module.scss` and the early-access submit. Use a pill radius and 14px if Figma stays the source of truth. |
| QA-17 | Low | Accessibility | Dialog, 1280×800 Chromium | The dialog opens on Close, not the email field. | Click “Get early access”. Note the focused control. | Focus moves to the email field. Actual: `querySelector('input, button, a')` matches the Close button because it precedes the input in the DOM. Escape still closes and restores focus. | `local-chromium-1280x800-dialog-invalid.png` | `app/components/EarlyAccess/EarlyAccessDialog.jsx` line 15. Focus the email input explicitly. |
| QA-18 | Low | SEO / metadata | Live HTML | Two manifests, and the canonical URL has no trailing slash while the sitemap home URL has one. | View the document head. Compare `rel=canonical` with the first sitemap URL. | One web manifest. Canonical and sitemap agree on the trailing slash. Actual: `/manifest.webmanifest` (from `app/manifest.js`) and `/site.webmanifest` (from `public/` plus `layout` icons). Canonical is `https://www.logym.fit`. Sitemap home is `https://www.logym.fit/`. The public manifest has no `start_url`. | n/a (response headers and HTML) | Keep one manifest. Pick one canonical form and use it in `app/layout.js` and `app/sitemap.js`. |
| QA-19 | Low | Performance | Lighthouse mobile, live | Images can be smaller. Lab performance is already 99. | Run Lighthouse mobile on https://www.logym.fit. | Modern, sized images. Actual savings flagged ≈ 434 KiB: `Hero.webp` ≈ 141 KB, `mockup-step2.png` ≈ 121 KB, step 1 ≈ 108 KB, step 3 ≈ 76 KB. Mockups are 402×402 PNG. Unused JS ≈ 78 KB is gtag. Render-blocking CSS ≈ 13 KB. Total payload ≈ 1679 KiB. | n/a | Re-encode the hero and export the three step mockups as WebP or AVIF. `next.config.mjs` already allows AVIF/WebP for the image optimizer; these files are static in `public/`. |
| QA-20 | Low | Motion | First paint, all viewports, when motion is allowed | The hero headline starts invisible. | Load `/` with animations allowed and read computed opacity of the `h1` in the first 100ms. Reload with `prefers-reduced-motion: reduce`. | Text is readable if JavaScript is slow. Actual: `.animate-on-scroll` starts at `opacity: 0` and `translateY(20px)` until the hero hook adds `.animate-in` (~300ms plus stagger). Reduced motion forces opacity 1. LCP in the lab is still 0.9s, so this is not a performance failure. | `local-chromium-1440x900-hero.png` (settled) | `styles/_mixins.scss` animate-prepare, and the hero title classes. Keep the reduced-motion path. Consider not hiding the LCP text before hydration. |
| QA-21 | Low | Content | Footer, all viewports | Capitalization is inconsistent in the legal cluster. | Read the footer link row. | One style: “Privacy Policy”, “Cookie Policy”, “Image license” or “Image License”. Actual footer label is “Cookies” while the page title is “Cookie Policy”. The image page is “Image license” beside “Privacy Policy”. | `local-chromium-1440x900-footer.png` | `lib/legal.js` `LEGAL_NAV` (lines 17–25) and the footer labels. |

### Figma notes that are not defects

Form/Field `2115:1059` matches the live field more closely than the button matches its component. Fill `rgba(5,6,5,0.3)`, radius 12, and the inset shadow `0 2px 6 rgba(0,0,0,0.55)` match. The error state is a red border, which matches the Figma error symbol and the live alert “Enter a valid email address.” Differences worth a design pass, not a bug on their own:

- Label is 12/16/600 in CSS. Figma label.small is Manrope SemiBold 13/18.
- Backdrop blur on the field is 6px in CSS and 12px in Figma.
- The 1px border at 4% white is effectively invisible. Figma’s border token on the field is empty, so the recessed fill is the intended edge. Screenshots still read as a field.

Primary CTA colors match: accent `#BDFF32`, hover `#D6FF98`, pressed `#A3E521`, ink `#101708`, glow `0 6px 20 rgba(189,255,50,0.278)`. Geometry is QA-16.

Solution steps are a fixed 240px column with staggered top margins (112 / 56 / 0) and stack at `max-width: 768`. That stagger is intentional. Step 1’s image crops a second workout card because the source PNG is cropped that way.

Header at 320×700 still fits (CTA right edge inside the viewport). The site-variant Home link is `display: none` below 420px; the logo still goes home. Not filed as a defect. See `local-chromium-320x700-blog-header.png`.

## Lighthouse

Lab, simulated throttling, Playwright Chromium. Not field INP. The closest lab proxies are total blocking time and max potential FID.

| Run | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT | FCP | Speed index | TTI | Max potential FID |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Live mobile | 99 | 100 | 100 | 100 | 0.9s | 0 | 110ms | 0.9s | 1.6s | 4.9s | 120ms |
| Live desktop | 100 | 100 | 100 | 100 | 0.3s | 0.004 | 0 | — | — | 0.3s | — |
| Local mobile | 100 | 100 | 100 | 69 | — | — | — | — | — | — | — |
| Local desktop | 100 | 100 | 100 | 69 | — | — | — | — | — | — | — |

Local SEO loses the “is crawlable” audit only because localhost is sent `X-Robots-Tag: noindex`. Live SEO is 100, including canonical, viewport, and crawlability.

Raw JSON: `audit/data/lh-live-mobile.json`, `lh-live-desktop.json`, `lh-local-mobile.json`, `lh-local-desktop.json`.

Opportunities that do not move the score much are in QA-19 (image bytes, gtag, render-blocking CSS).

## axe-core

49 runs, **0 violations**, 0 tool errors.

Coverage: Chromium landing page at all eight viewports; secondary routes at 360, 768, and 1440; Firefox and WebKit landing at 390.

`color-contrast` is **incomplete** on many nodes (about 46 on the landing page, about 158 on a blog article) because text sits on the video or on gradients. Incomplete is not a pass. QA-01 is the manual measurement of the hero. Flat token pairs listed under “What passed” meet AA.

Other checks that were exercised by hand and passed: one `h1` on the landing page, landmarks (`header`, `main`, `footer`), skip link, form label, `aria-invalid`, `role="alert"` on the error and `role="status"` on success, dialog name, focus return, and visible `:focus-visible` outlines (2px solid white or lime on buttons and links; the email field uses a lime border because `outline` is removed). The empty second `[role=alert]` on the page is Next’s visually hidden route announcer, not a product bug.

## Prioritized fix list

1. **QA-02 and QA-03 together.** Stop publishing a privacy promise the site does not keep, and stop rendering `LEGAL-TODO` and the operator placeholder. This is the trust cluster.
2. **QA-01.** Darken or solidify the hero scrim, and stop parking the yellow paper under the type on small screens.
3. **QA-04.** Make the store badges obviously inert, or actually disabled.
4. **QA-05.** Clip horizontal overflow, or stop the benefit slide from extending scroll width.
5. **QA-06.** Replace the watermarked hero video.
6. **QA-13.** Drop `/casestudy` from the sitemap until it is English, keyed correctly, and in the site chrome.
7. **QA-07, QA-08, QA-09, QA-10, QA-11, QA-12.** Footer rule, unlabeled 80% bar, “single click”, benefit mismatch, hardcoded 100+, Geist.
8. **QA-14 and QA-15.** Branded 404, and cards that are links.
9. **QA-16.** Pill radius and 14px type if Figma remains the source of truth.
10. **QA-17 through QA-21.** Dialog focus, one manifest, image weight, headline opacity, label capitalization.

## Evidence index

| Path | What it is |
| --- | --- |
| `audit/screens/` | Section and page screenshots for the viewports and engines above |
| `audit/screens/annotated-store-badges-390.png` | QA-04, and the bright frame used for QA-01 |
| `audit/screens/annotated-horizontal-scroll-360.png` | QA-05 |
| `audit/screens/crop-hero-1920-br.png` | QA-06 |
| `audit/figma/` | Button and form-field exports |
| `audit/data/axe.json` | 49 axe runs |
| `audit/data/lh-*.json` | Four Lighthouse runs |
| `audit/data/functional.json` | Link crawl, dialog, form, reduced motion, 1RM |
| `audit/data/live-form.json` | Production form probe (valid POST aborted) |
| `audit/data/visual-*.json` | Overflow, type, and geometry measurements |
| `audit/mock-waitlist.mjs` | Local waitlist double |
| `audit/run-audit.mjs` | Playwright harness |

## Out of scope

The native iOS and Android apps, store listings, and the Render waitlist service beyond the marketing form’s request and response. No completed signup was sent to production.
