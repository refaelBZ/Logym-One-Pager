# Launch wave 1: truth and safety fixes

Status: **approved by the owner 2026-12-30.**
Base: `origin/main` at `a860933`. Branch after approval: `fix/launch-wave-1`.
Repo: `Logym-One-Pager`. No server, app or design-structure changes.

## Goal

Nothing on www.logym.fit is false, internal or promised without a mechanism behind it.

## Units (one commit each)

| # | Change | Files | Done when |
|---|---|---|---|
| 1 | Remove the fixed "100+ lifters" line everywhere (LP2.1) | `lib/site.js`, `Hero`, `EarlyAccessForm`, related styles | No waitlist count on any page |
| 2 | Truthful waitlist copy (table below) | `FinalCTA`, `lib/site.js`, `EarlyAccessForm`, `privacy/page.jsx` | No "free product" or self-serve unsubscribe claim |
| 3 | Remove internal notes from legal pages | `contact`, `privacy`, `terms`, `image-license`, `lib/legal.js`, `LegalDocument` | No "LEGAL-TODO", `MONGO_URI`, "codebase", "to be confirmed", "before launch" or bracketed placeholder in rendered pages |
| 4 | Load Google Analytics only after Accept | `GoogleAnalytics`, `lib/analytics.js` and test, `cookies/page.jsx` | No request to Google before a choice or after refusal; accepting loads it without a reload |
| 5 | Rename the honeypot input so autofill skips it | `EarlyAccessForm` | New name in the DOM; request body unchanged, so the server needs no change |
| 6 | Delete `/casestudy` | `app/casestudy`, `components/CaseStudy`, `public/images/*.png`, `lib/analytics.js`, `sitemap.js` comment | `/casestudy` returns 404; build passes |
| 7 | Upgrade `next` 15.4.10 to 15.5.31 | `package.json`, lockfile | `npm audit --omit=dev` shows no `next` advisory |

### Unit 2 copy

| Place | Now | Proposed |
|---|---|---|
| Final CTA | "...starts with a single click. No payment, no commitment. Just results." | "...starts with a single click. Joining the waitlist is free." |
| `CTA_TEXT` (blog, tools) | "... Free, no commitment." | "... Joining the waitlist is free." |
| Under the email field | "No spam. Unsubscribe anytime." | "No spam. To unsubscribe, email privacy@logym.fit." |
| Privacy, waitlist purpose | "...and to write to you about Logym" | "...to send you an early access invitation" |

### Unit 3 rules

- Operator: "Refael Ben Zikri, Israel" (decision log 2026-12-26). The street address is **not** published.
- API hosting: Render.
- OpenAI paragraph: keep only "We do not send your workout content to generative AI providers."
- Image license: claim ownership of the Logym name and logo only.
- The "draft pending legal review" banner **stays** until D4.1.
- No new legal claims. Sentences that only asked the owner or a lawyer to confirm something are removed; claims that depend on them are removed too, not asserted as fact (for example transfer safeguards).

## Open PR 46 (overlaps units 3 and the hero)

`cursor/qa-legal-hero-overflow-90d0` also removes the placeholders, but it removes the draft banner before D4.1 and states "we use appropriate transfer safeguards" after deleting the note to confirm it.
Proposal: close it unmerged and take only the operator name and Render hosting into unit 3. Its hero store-badge and mobile-overflow changes move to wave 2.

## Not in this wave

Structure and hero promise (wave 2), new legal text P2/T2 (D4.1), age 16 to 18 (LP6), account deletion page (LP5), automatic unsubscribe and monitoring (before the first email), blog "ready-made plan" claims (needs an owner decision).

## Checks

`npm run lint`, `npm test`, `npm run build`; then a browser pass on desktop and mobile: home, legal pages, consent accept and reject with the network log, `/casestudy`. No live signup is submitted.

## Owner actions before merge

- Send a test mail to `privacy@logym.fit` and `support@logym.fit` and confirm both arrive. Unit 2 depends on it.
- Merge the PR (never merged by the agent).
