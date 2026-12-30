# Launch wave 2: home page structure, design and claims

Status: **Approved by the owner on 2026-12-30**, with all recommendations in section 7. Section 5 is done in PR 47. This branch is stacked on `fix-launch-wave-1` until PR 47 is merged.

Scope: the home page, its header and footer. No final copywriting: new lines are taken from the approved messaging or are short working text. Blog and tools are out of scope.

Sources (Logym-App): `product-specs/strategy/messaging.md` (approved 2026-12-22), `positioning.md`, `audience-research.md`, `shared/design-rules.md`, `features/trial-and-subscription/spec.md`, `apps/mobile/src/ui/tokens`.

## 1. Page structure

| # | Section | Job | Content source |
|---|---|---|---|
| 0 | Header | Logo, Blog, Tools, "Join the waitlist" button | Reuses the existing button |
| 1 | Hero | Say it is for strength training, give the promise, show the product, take the email | Primary promise: "Effortless real-time workout logging. Progress you can see." Real workout screen in a phone frame. Email form |
| 2 | Friction | One familiar moment | "Still scrolling through notes between sets?" |
| 3 | How it works | Three steps: last numbers are there, change what differs and log, rest | Messaging, audience table. Three real screens |
| 4 | Progress | See how each lift changes over sessions | "Know what you lifted. Know where you stand." Real progress screen |
| 5 | FAQ | Price model, platforms, age 18+, your data and export, when it launches | Facts only |
| 6 | Final form | Email form and what happens next | Existing form |
| 7 | Footer | Legal links | Fixed wrapping |

Removed: the three "stuck" cards, "More than tracking" (benefits), the standalone progress bar, the stock hero video.

## 2. Design: match the app

Colors and fonts already follow the app tokens. The gap is in how they are used.

| Now | App rule | Change |
|---|---|---|
| Full-width lime section | Lime is for a primary action or a selected item only | Dark canvas everywhere; lime only on buttons and data |
| Small lime line above every title | No eyebrow above titles | Remove |
| Icon cards and alternating icon rows | No such pattern in the app | Replace with real screens and plain text |
| All-caps two-color headline | App titles are sentence case, Space Grotesk Bold | Sentence case; at most one lime phrase |
| Cropped square screenshots | n/a | Full screens in a phone frame |
| One generic glass card everywhere | Interactive card / Info card / Recessed input | Three matching web presets in one shared place |
| Flat background | Canvas with two soft lime glows | One shared screen background |

Rules for the build: reuse one shared button, card, section heading, phone frame and email form. Values come from `styles/_vars.scss` and the app spacing and radius scale. No new dependency.

## 3. Layout defects seen in the current build

1. Mobile (375x812): the cookie banner covers most of the first screen, including the store badges. Make it compact.
2. Header has no sign-up action.
3. Footer wraps into a second line that starts with a separator.
4. Body text is very small and faint in several cards and on the lime section.
5. The progress bar floats alone with no label.
6. The empty hero mockup container is still in the code (desktop shows stock video only).

## 4. Claims

| Current line | Problem | Action |
|---|---|---|
| "Start seeing results" / "Real results" / "Results you can see & feel" | Reads as a physical result guarantee, which messaging forbids | Use "progress you can see" (recorded performance) |
| "Log weight and reps in seconds" / "Save precious time" | No speed claim has been validated | "In real time", "with a few taps" |
| "Stay relentlessly motivated" | Unsupported outcome | Remove |
| "All the effort, but no visible results?" | Implies the app produces results | Remove |
| "The path to real progress starts with a single click" | Overpromise | Say what joining gives: an email at early access |
| "Joining the waitlist is free" with no price anywhere | A visitor can assume the app is free; it is a trial then a paid plan | FAQ states it |

Every product statement and screenshot on the page must be checked against the app code before the PR. Anything not found in the code is removed or reported. In particular: previous values in the pickers, rest timer, export, progress view (charts are locked after the trial), workout without signup. Do not claim offline use.

## 5. Three leftover sentences (added to PR 47, not to this wave)

- Terms §3: replace "Logym is provided free of charge today." with "Logym is not yet publicly released." Keep the rest of the paragraph.
- Privacy §6: delete the line "Based on the current architecture:".
- Accessibility §5: replace the first sentence with "This statement is based on the current Logym website and app." Keep the second.

Effective dates on these pages stay as PR 47 set them.

## 6. Execution

PR 47 is merged first. Then branch `feature/launch-wave-2` from `origin/main`, one commit per unit:

| Unit | Work | Agent |
|---|---|---|
| A | Screenshots: export the needed screens from Figma v2 (demo data only) | sonnet |
| B | Shared presets: background, cards, section heading, phone frame | sonnet |
| C | Header, hero, friction | sonnet |
| D | How it works, progress | sonnet |
| E | FAQ, final form, footer, cookie banner size; remove unused components | sonnet |
| F | Separate reviewer: claims against app code; screenshots at 375, 768 and 1440; contrast and keyboard check | sonnet |

Units B to E run one after another in one agent. F is a second agent. Done when lint, tests and build pass, F reports no open finding, and the PR has a preview link for the owner. No merge by the agent.

## 7. Decisions (approved 2026-12-30)

1. Headline: the approved primary promise.
2. Screenshots: exported from Figma v2.
3. Store badges: replaced by a plain "Coming soon to iOS and Android" line. The growth log (2026-11-23: no mobile app mention before store launch) still needs this change recorded.
4. Price in FAQ: "Free trial, then a paid plan", no amounts.

## Not covered

Legal pages awaiting LP1-LP7, account deletion page, automatic unsubscribe and monitoring, and the "ready-made plans" claim in one blog post (the app has none; the 2026-11-16 decision keeps it).
