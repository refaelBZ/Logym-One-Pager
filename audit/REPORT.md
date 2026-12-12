# LoGym landing page — design and conversion review

Reviewed 4 December 2026. Live site: https://www.logym.fit (and https://logym.fit, which redirects). Source: `refaelBZ/Logym-One-Pager` on `main`. Design system: Figma file `MDyGEBht2xTwTlJOXWJ5yB`, page **v2 Components** (type scale `2465:202`, materials `2118:120`, primary button `2114:877`), checked against **v2 Home** (`2225:45`), **v2 Workout · Set entry** (`2030:2`), and **v2 Stats · Workouts** (`2050:2`).

Screenshots were taken with Playwright, animations forced to their resting state. Viewports: 390×844, 360×800, 1440×900, 1280×800. This document recommends. It does not change the product.

---

## Executive summary

The page has a real product and a real waitlist, and it hides both. The first screen is a four-line slogan, a definition of the category, and two store controls that cannot be tapped. The app — one screen, three wheels, last session already filled in — does not appear until a full-bleed lime band, two scrolls down on a phone.

Five decisions fix the page.

1. **Adopt the greeting pattern already in the app.** Home sets “Good morning,” in Text `#F4F7F1` and “Dana.” in Lime `#BDFF32`, Space Grotesk Bold, sentence case. The landing H1 should work the same way, capped at the Figma `display.hero` size of 56px. Lime is a payoff line. It is used twice on the page: the hero, and the product-moment section. Every other headline is a size split in one color. The 2px lime tick above every H2 goes away.
2. **Replace “More than tracking. Real results.”** with one product moment: the wheels opening on last time’s weight, reps, and difficulty. The three glass tiles and the unlabeled 80% bar say the same thing as the sections around them, and they say it with an icon.
3. **Take “Coming soon” out of the hero.** The store rows are 52px tall, the same height as the real button, in control-glass, with a top highlight. On a 390×844 phone they sit in the thumb zone (y 610–726) while the real button sits at y 476. Replace them in the hero with one muted sentence. Give the stores a quiet launch section near the end: text, a 16px mark, “Not open yet”, no fill, no border, no shadow.
4. **Reorder.** Hero (claim + waitlist) → the moment (proof of that sentence) → how it works, in a straight row on the canvas → a short “why”, after the visitor has seen the app → launch status → the email form. Delete the orphan progress bar.
5. **One lime control on screen.** The waitlist button becomes a pill, matching Figma primary (radius = half the height, glow `0 6px 20px rgba(189, 255, 51, 0.28)`). When that button scrolls away, the same pill appears in the header. Blog and Tools stay in the footer on this page.

Measured length today: **6.4 screens at 390×844** (5,378px) and **4.8 screens at 1440×900**. About two of those screens are the problem cards and the benefit rows repeating each other.

---

## 1. Headline system

### What is live

Every measured value below is computed style on https://www.logym.fit.

| Element | Copy | 390×844 | 1440×900 | Color | Case |
|---|---|---|---|---|---|
| H1 | STOP CHECKING BOXES. START SEEING RESULTS. | 38.78 / 40.33, tracking −1.16px, block height 161px | **68 / 70.72**, tracking −2.04px, block height **283px** | `#F4F7F1`, second sentence entirely `#BDFF32` | All caps, via the source string. `text-transform` is `none`. |
| H2 problem | That feeling of being stuck? It's real. | 29.34 / 32.86, tracking −0.88px | **48px**, same metrics as the other three | `#F4F7F1` | Sentence |
| H2 solution | Train smarter. And simpler. | same 29.34 | same 48px | `#101708` on the lime band | Sentence |
| H2 benefits | More than tracking. Real results. | same 29.34 | same 48px | `#F4F7F1` | Sentence |
| H2 close | Your time is too precious to waste on guesswork. | same 29.34, wraps to 121px | same 48px | `#F4F7F1` | Sentence |
| H3 card titles | questions, then Title Case steps, then “Clarity & Focus” | 20 / 26, tracking −0.2px, weight 700 | 22px from the `992px` breakpoint | white, or `#101708` on lime | Mixed |
| Dialog title | Get early access | 24px (`1.5rem`), tracking −0.02em | same | `#F4F7F1` | Sentence |
| Overline | COMING SOON | 11 / 16, weight 700, tracking 0.3px, uppercase | same | `#BDFF32` | All caps |

Family is correct: Space Grotesk for headings, Manrope for body and the button. Weight 700 on display type matches Figma Bold.

The scale does not. Figma’s largest style, `display.hero`, is **56/60, Bold, tracking −2px**. The live H1 reaches **68px** from roughly a 1090px viewport up, because `--fs-h1` clamps to `4.25rem`. At 68px the tracking of −0.03em happens to land near −2px, which is the Figma value for a 56px size, so the desktop headline is both too big and too loosely tracked for that size. Line-height 1.04 against Figma’s 60/56 = 1.07, and against `display` 44/38 = 1.16. Four lines of capitals at 68px consume 283px before the subtitle starts. That is why, on 1440×900, the real button sits at y 604 and the store row sits at y 746.

`--fs-h2` clamps to `3rem` (48px). Figma has no 48px style. The nearest display style is 38. All four H2s share that one size. `headingTitle` and `subHeadingTitle` in `styles/_mixins.scss` are the same mixin, so the two names promise a hierarchy the CSS does not have.

`$tracking-display` is −0.05em and is not applied to the H1. The H1 uses −0.03em from the global `h1` rule. `$font-size-xl` and `$font-size-xxl` are both 44px and are not what the page renders.

### What Figma already decided

From the type scale board and the Home screen:

| Role | Spec | Sample in the file |
|---|---|---|
| `display.hero` | Space Grotesk Bold, 56/60, tracking −2 | `0:34` |
| `display` | Space Grotesk Bold, 38/44, tracking −1.5 | “Good morning, Dana.” — the name is Lime, the rest is Text |
| `title` | Space Grotesk Bold, 26/32, tracking −0.5 | “My progress” |
| `heading` | Space Grotesk Bold, 22/28, tracking 0 | “Bench press”, rendered in Lime when it is the exercise name |
| `overline` | Manrope Bold, 11/16, tracking +0.3 | “Up next”, sentence case, Lime, sitting on a real card |
| `body` | Manrope Regular, 14/22 | — |
| Text / Muted / Lime / Canvas / On lime | `#F4F7F1` / `#A5ADA2` / `#BDFF32` / `#090B09` / `#101708` | — |

The component-page rules say sentence case, and one lime CTA per screen. The Home greeting is the headline system. The marketing page should extend it.

### The three treatments

**(a) Two-tone.** Setup line in `#F4F7F1`, payoff line in `#BDFF32`, same size and weight. This is the greeting. It works when the second line is the point of the section and can stand as a short phrase. It fails when the whole second sentence is painted lime, which is what the live H1 does: the accent stops meaning “this word” and starts meaning “half the headline.”

**(b) Size or weight split, one color.** A Manrope Bold 11/16 overline in Lime (the Figma overline), then a Space Grotesk punch in Text only. Or a large line in Text with a smaller muted line under it (`18/24`, weight 500, `#A5ADA2`). Use this wherever a second color would turn the page into a lime checkerboard.

**(c) When to use which.**

- Two-tone, twice per page: the hero, and the product-moment section that replaces “More than tracking.”
- Size split, Text only: how it works, the short “why”, the closing waitlist.
- Large line + muted smaller line: the launch section. “Not yet.” must not be lime. Lime there would read as a button.
- One accent per headline. An overline, a lime word, and the 2px tick are three accents. The tick is the one to delete. It is 36×2px, repeated on all four H2s, and it is not in the type scale.
- Sentence case everywhere, including the overline. All caps is retired. The live “COMING SOON” and the all-caps H1 are the two violations.
- Size ceiling: hero uses `display.hero` and stops at 56px. Section punches use `title` (26/32) below 768px and `display` (38/44) from 768px up. Card titles use `heading` (22/28) at every breakpoint. The 20px mobile H3 and the 24px dialog title are off the scale; the dialog title should be `title` at 26px or `heading` at 22px.
- On a lime surface, if one is ever used again, type is `#101708` and there is no lime word. The current solution H2 already does the ink part correctly, then adds the tick in `rgba(16, 23, 8, 0.55)`.

### Recommended system

Use (a) for the hero and the moment. Use (b) for everything else. Cap the hero at 56px. Delete the tick.

Hero, recommended copy:

- Overline: `Workout logging`
- H1: `Last time,` / `still on screen.`
- Support: `Weight and reps, between sets, in seconds. You built the workout once. You don't think about it again.`

“Stop checking boxes” can be a habit app, a to-do app, or a CRM. The photograph behind it is a yellow sheet of paper and a hand, which illustrates the metaphor and misses the gym. A lifter should be able to say what this is in five seconds: last session’s numbers are still on the screen. The support line names the nouns (weight, reps, seconds, a workout you built). The H1 does not have to carry them.

### Exact CSS

```css
.eyebrow {
  font-family: Manrope, sans-serif;
  font-weight: 700;
  font-size: 11px;
  line-height: 16px;
  letter-spacing: 0.3px; /* Figma overline +0.3 */
  color: #BDFF32;        /* Lime */
}

.heroTitle {
  font-family: "Space Grotesk", sans-serif;
  font-weight: 700;
  font-size: clamp(38px, 2.1vw + 30px, 56px); /* display → display.hero */
  line-height: 1.07;     /* 60/56 and 44/38 */
  letter-spacing: -0.036em; /* −2px at 56px, −1.4px at 38px */
  color: #F4F7F1;        /* Text */
}
.heroTitle .accent {
  display: block;
  color: #BDFF32;
}

.sectionTitle {
  font-family: "Space Grotesk", sans-serif;
  font-weight: 700;
  font-size: clamp(26px, 1.2vw + 20px, 38px); /* title → display */
  line-height: 1.16;
  letter-spacing: -0.02em; /* −0.5px at 26, −1.5px at 38 */
  color: #F4F7F1;
}

.support {
  font-family: Manrope, sans-serif;
  font-weight: 400;
  font-size: 16px;       /* hero; section support stays 14/22 */
  line-height: 24px;
  color: #A5ADA2;        /* Figma Muted. See DS-12. */
}

.mutedLine {
  font-family: "Space Grotesk", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 24px;
  color: #A5ADA2;
}
```

Hero support may stay `#C9D1C6` only while it sits on the video. The stylesheet comment already records that `#A5ADA2` measures about 3.5:1 on the brightest frame. On the flat canvas, `#A5ADA2` is 8.6:1 against `#090B09` and is the right color. If the hero keeps the video, darken the overlay until Muted passes, and use one secondary color.

### Section headlines in the new system

| Section | Treatment | Copy |
|---|---|---|
| Hero | (a) two-tone, `display.hero` | Workout logging / **Last time,** / **still on screen.** |
| The moment | (a) two-tone, `display` | During the set / **Last time is** / **already there.** |
| How it works | (b) overline + Text punch | How it works / **Build it once. Log it in seconds.** |
| Why | (b) overline + Text punch | Why it's built this way / **The rack is a bad place to remember.** |
| Launch | (b) large + muted line | Where it will live / **On both stores.** / Not yet. |
| Close | (b) overline + Text punch | Early access / **Be first to open it.** |

Mockups: `mockups/hero-mobile.png`, `mockups/hero-desktop.png`, `mockups/headlines.png`.

---

## 2. Consistency findings

Severity is against the Figma system and against the page itself. “Keep” items at the bottom are measured deviations that should stay.

| ID | Severity | Element | Current | Expected token | Fix |
|---|---|---|---|---|---|
| DS-01 | High | Hero H1 size | Clamp max `4.25rem` (68px). At 1440×900: 68/70.72, tracking −2.04px, 283px tall, four lines of capitals. | `display.hero` 56/60, tracking −2px. Mobile is already near `display` (38.78px vs 38). | Cap at 56px. Sentence case. Two lines. |
| DS-02 | High | Hero accent | The entire second sentence is `#BDFF32`. | Home greeting: one payoff line in Lime, the setup in Text `#F4F7F1`. | Lime only `still on screen.` |
| DS-03 | High | All four H2s | Identical. Desktop 48px, which is not a Figma style. Mobile 29.34px, near `title` (26) but not on it. | `title` 26/32 below 768px, `display` 38/44 from 768px. | One section scale. Stop at 38px. |
| DS-04 | Medium | `headingTitle` / `subHeadingTitle` | The two mixins in `_mixins.scss` are the same rules. | A name difference should be a size or a color difference. | Delete one mixin. |
| DS-05 | High | H2 decoration | 36×2px lime rule, `margin-bottom: 20px`, on every H2 including the lime band (there it is `rgba(16,23,8,0.55)`). | Not in the type scale. The overline already carries “this is a section.” | Remove the tick. |
| DS-06 | Medium | H3 | 20/26 on mobile, 22px from 992px. Card titles mix questions, Title Case (“Choose Your Workout”, “Clarity & Focus”), and sentence case. | `heading` 22/28 Bold, sentence case, at every width. | 22/28 everywhere. Sentence case: “Choose your workout.” |
| DS-07 | High | “COMING SOON” | 11/16 Bold, tracking 0.3px, uppercase, Lime, labeling two dead controls. | Overline is that size and tracking, sentence case, and it labels real content (“Up next” on the workout card). | Retire this overline with the badges. |
| DS-08 | High | Primary button | Height 52, radius **16px**, Manrope 16px Bold, tracking 0.01em, fill `#BDFF32`, glow matches. Width hugs text (203px) in the hero and goes full width in the form. | Figma primary is a **pill** (radius = 26px on a 52px control), label 14/20 Bold, tracking 0. One per screen. | `border-radius: 999px`. Label 14/20, tracking 0. |
| DS-09 | High | Store badges | Height 52, radius 16, glass fill `rgba(28,32,28,0.72)`, border `rgba(244,247,241,0.16)`, shadow `inset 0 1px 0 rgba(244,247,241,0.22)`. Full width (350px) at 390. Side by side (136px and 149px) at 1440. | Non-interactive status. Figma’s insight card is explicitly “informational, never tappable,” and it does not borrow the button’s height. Control glass is for controls. | Remove from the hero. Spec in section 4. |
| DS-10 | High | Benefit icons | Feather (`react-icons/fi`) at 40px, stroke 1.75, Lime, inside an 80px glass tile (64px on mobile, radius 24). The clock is also the second problem-card icon. On mobile the tile sits on top of the glass card. | Figma icons are the custom 22–24px set. Rule on the components page: no glass on glass; inside a glass card, only recessed or lime. | 24px icons, or no icon. If a well is needed, recessed (inset shadow), 40px, not a second glass surface. |
| DS-11 | High | Depth language | Inputs are recessed and correct: fill `rgba(5,6,5,0.3)`, radius 12, shadow `inset 0 2px 6px rgba(0,0,0,0.55)`. That matches Figma recessed (`#050605` at ~30%, inner shadow `#0000008C`, offset (0, 2), blur 6). Cards then override `liquid-glass` back to a flat top highlight, so they don’t float. Badges use the raised highlight. | Five materials: Card (glass), Recessed (inset), Control glass, Lime (glow), Floating (0 10px 28px black). Inputs sink. Buttons glow. Cards sit. Dead rows do neither. | Keep the input. Stop using control-glass on anything that is not a control. |
| DS-12 | High | Color named “muted” | `$color-text` is `#A5ADA2`. `$color-text-muted` is `#C9D1C6`, which is lighter. Figma’s variable `Muted` is `#A5ADA2`. The hero subtitle uses the lighter one; body copy uses the darker one. | One secondary ink: `#A5ADA2`. | Rename so Muted means `#A5ADA2`. Keep `#C9D1C6` as a hero-on-video exception only. |
| DS-13 | High | Solution background | Full-bleed `#BDFF32` with a white sheen on the top 24%. It is the only section that changes the canvas. Mobile height 1,473px. | Lime is the CTA, the active chip, the exercise name, and the positive bar. The components page: one lime CTA per screen. Canvas stays `#090B09`. | Put the three phones on the canvas. Lime stays inside the UI and on the waitlist button. |
| DS-14 | Medium | Radius on similar surfaces | Buttons and badges 16. Inputs 12. Problem cards 20. Final panel, icon tiles, and phone frames 24. | App scale 4, 8, 12, 16, 20, 24, 32, full. Values are on the scale; the assignment isn’t. | Pill for the CTA. 12 for fields. 20 for cards. 24 only for a device frame. |
| DS-15 | Medium | Body sizes for the same job | Hero support 17px, 18px from 768px, color `#C9D1C6`. Solution intro 16px. Step descriptions 14px. Problem and benefit body 16px. Final support 17/18px in `#A5ADA2`. | App body is 14/22. A marketing site may sit at 16/24. It should sit there once. | 16/24 for section support and card body. 14/22 for captions under the phones. |
| DS-16 | Medium | Vertical rhythm | Problem, solution, benefits, close: 64px padding mobile, 96px desktop. The bar section is 24px padding and **56px tall**. | One section step. The bar is not a section. | Delete the bar. Use 48px mobile / 80px desktop once the sections are fewer. |
| DS-17 | Medium | Step numerals | 3.5rem, 4rem from 992px, weight 700, color `rgba(16,23,8,0.18)`. | Decorative type at 56–64px is above `display.hero` and below readable. | Drop the giant numerals. Use the overline or a 22px “1”. |
| DS-18 | Low | Dialog title | 24px, tracking −0.02em. Off the scale, between `heading` 22 and `title` 26. | `title` 26/32 or `heading` 22/28. | 26/32. And the title should not repeat the button; see the close section. |
| DS-19 | Medium | Header on the landing page | Fixed 64px glass bar. Links: Home (lime, current), Blog, Tools. No CTA. Interior pages add a CTA at radius **12px** (`$radius-md`) on the same `button-premium` mixin the hero uses at 16px. | One button radius. On this page the header’s job is the logo, then the waitlist once the hero button has left. | Landing header: logo, and the pill after the hero scrolls away. Blog and Tools live in the footer here. |
| DS-20 | Low | Dead or misleading tokens | `$font-weight-normal` and `$font-weight-medium` are both 600, because Manrope has no 500. `$font-weight-light` is 400 and is what body copy actually uses. | Figma body is Regular 400, label is Bold 700, `label.small` is SemiBold 600. | Call 400 Regular and 600 SemiBold in new rules, so “normal” stops meaning semibold. |

**Keep, on purpose.**

- Web border `#5C675A` versus Figma stroke `#414940`. Contrast against the canvas is 3.3:1 versus 2.1:1. The lighter border is what clears WCAG 1.4.11 for a non-text boundary. Do not “fix” it back to the Figma stroke.
- The waitlist field. It is the one control that already follows recessed: inset shadow, 12px radius, no outer glow. The unused `input` mixin in `_mixins.scss` draws a different field (`#141714` fill, `#6A7668` border, no inset). New fields should copy the form, not that mixin.
- CTA glow `0 6px 20px rgba(189, 255, 50, 0.28)` matches Figma `#BDFF3347`. Keep it on the one real button.
- Solution body `#3D5A22` on `#BDFF32` measures 6.5:1. It passes. If the lime band is removed, this color goes with it.
- Manrope has no weight 500. Mapping a “medium” UI style to 600 is fine. The bug is the token name, not the fallback.

Reference frames saved with this audit: `figma/type-scale.png`, `figma/buttons.png`, `figma/materials.png`, `figma/home.png`, `figma/workout.png`, `figma/stats.png`, `figma/field.png`.

---

## 3. Section by section

Order today, from `app/page.jsx`: Header, Hero, Problem, Solution, Benefits, Progress bar, Final CTA, Footer.

### Header

**Job.** Identify the product and keep one way forward in reach.

**Does it deliver.** The wordmark is right: Space Grotesk Bold, 24px, tracking −0.045em, `#F4F7F1`. The bar is glass over the video, which matches the app’s floating material. Then the only actions are Home, Blog, and Tools. Home is lime because it is current, so the accent color is spent on a link to the page the visitor is already on. There is no waitlist in the bar. After the hero, the next email field is roughly five screens down on a phone.

**Rewrite.** Logo on the left. No text links on this page. The pill `Get early access` is hidden while the hero button is on screen (one lime control), and it fades in when that button leaves the viewport. Height 40px in the 64px bar, so it clears a thumb without growing the bar. Blog and Tools remain in the footer, where the legal links already live.

### Hero

**Job.** In five seconds: what it is, who it’s for, what to do.

**Does it deliver.** A visitor can tell there is a button and that something is “coming soon.” They cannot tell this is a workout log until the subtitle, and the subtitle is a definition: “Logym is a workout tracker: log weight and reps in seconds and see your progress over time.” “In seconds” is the only concrete claim, and it is the third clause. The H1 is a slogan. The right half of the desktop hero is empty on purpose: `.mockupWrapper { display: none; }` with a comment that the phone was going to live there. The video does the job of the metaphor (a person, a yellow page, a pen) and not the job of the product.

The button itself is the right action. `Get early access` opens a dialog with a recessed email field, a privacy link, and a real success state. That mechanism should stay. Its placement should change: on 390×844 the button bottom is at y 528, and the two dead store rows occupy y 610–726. The thumb rests on the controls that do nothing.

**Rewrite.** See section 1 for the headline and section 4 for the status line. Layout:

- Mobile: overline, two-line H1, two-line support, pill, one status sentence, then the top of the set-entry screen (wheels visible, no second page button). The hero does not need to be `100svh` if the content is shorter; it does need the pill inside the first screen, in the lower half, with nothing under it that looks pressable.
- Desktop: the same column on the left, max width about 36rem, and the set-entry phone on the right. The video can stay behind a darker overlay, or it can go. The phone is the picture. The empty `mockupWrapper` is the slot.

Support line under the button, both breakpoints: `iOS and Android. We'll email you when it opens.`

`Join 100+ lifters on the waitlist` moves to the form, once. In the hero it competes with the value sentence.

Mockups: `mockups/hero-mobile.png`, `mockups/hero-desktop.png`.

### Problem — “That feeling of being stuck? It's real.”

**Job.** Make the specific pain recognizable, so the product feels necessary.

**Does it deliver.** The pain is real and the copy almost says it. “Can't remember the weights from last week's session?” is the product’s reason to exist. It is written as a question the page asks the visitor, under a 40px question-mark icon, inside a glass card with 32px of padding. Three of those cards are 1,046px tall on a phone. The second card (“guesswork”) and the third (“no visible results”) are repeated almost verbatim by the final headline and by the benefits section. The clock icon comes back in benefits for a different claim.

**Rewrite.** Move this section to after the visitor has seen the app, and cut it to a strip. No cards, no Feather icons.

- Overline: `Why it's built this way`
- H2: `The rack is a bad place to remember.`
- Three lines, 16/24, Muted, with a Text label in `heading`:
  - **Last set.** The weight is gone by the time you unrack.
  - **The rest.** If logging takes a minute, you skip it on the last set.
  - **The picture.** Hard sessions that never become a number feel like being stuck.

That third line is the only place “being stuck” earns its keep, because by then the visitor has seen the number.

### Solution — “Train smarter. And simpler.”

**Job.** Show the three-step product with the real screens.

**Does it deliver.** This is the strongest section, and the layout works against it. The phones (`mockup-step1.png`, `mockup-step2.png`, `mockup-step3.png`) are the actual UI: home carousel, the wheels, the session bars. They are 220px wide, in a staircase (`margin-top: 112px / 56px / 0`), on a lime field. The staircase reads as a chart. The giant numerals under them are at 18% opacity. Step titles are Title Case and the descriptions are generic (“seamless, effortless”). On mobile the stack is centered and the lime field runs 1,473px, close to two screens. Desktop at 1440 shows the staircase clearly: step 1 sits a full phone lower than step 3, so the eye does not travel 1 → 2 → 3.

The `+6.7%` and `+8.1%` inside the third screenshot are interface, and nothing on the page says so. Next to marketing claims about “real results,” a visitor can read them as customer proof. Caption the phones.

**Rewrite.** Same three screens. Straight row. Canvas background. Phone width closer to 280px on desktop, 100% of a 360px column on mobile with a 24px radius. Number in `heading` (22px), not 64px.

- Overline: `How it works`
- H2: `Build it once. Log it in seconds.`
- Support: `Three steps. The workout is yours. The logging happens between sets.`
- 1. **Pick the workout.** The one you already built. It is on the home screen.
- 2. **Log the set.** Weight, reps, difficulty. Then back under the bar.
- 3. **Read the change.** A percentage against last time. The bars are the sets you logged.
- Caption under each frame, 12/16 SemiBold, Muted: `The app`.

### Benefits — “More than tracking. Real results.”

**Job.** This is where the page should prove the headline. It is the section the owner flagged, and the flag is right.

**Does it deliver.** It does not. The H2 is a negation (“more than tracking”) followed by a noun that is never shown (“real results”). Under it, three rows:

| Title | Body | What it actually is |
|---|---|---|
| Clarity & Focus | “See last time's weight and reps on the exercise before you log the set.” | The best sentence on the page, buried under an eye icon. This is the product. |
| Data-Driven Motivation | “See your progress visually and stay relentlessly motivated on your journey.” | A restatement of step 3, plus filler. |
| Results You Can See & Feel | “Save precious time on logging and invest it in hard work that pays off.” | The title says results. The body says speed. The clock repeats the problem section. |

Desktop alternates the glass tile to the left and right of a wide glass card, so the icon and the sentence are separated by a gutter and never form a point. Mobile stacks the tile on top of the card, glass on glass, and the section is 920px. Nothing in the section is a result: no last-set value, no percentage, no screen.

#### Three directions

**A. Outcome, as the product screen.** One stats card, the one already designed in Figma: eyebrow “Overall progress”, value “+7.4%”, note “Average progress across recent workouts”, and the session bars. Copy:

- Overline: `After a few sessions`
- H2: `A percentage,` / `not a feeling.`
- Support: `Every set you log becomes a change versus last time. This is the progress screen, with sample sessions, not a customer quote.`

The last sentence is required. Pre-launch, an unlabeled +7.4% is a false testimonial. Use this direction when there are real aggregated numbers to put in the card. Until then it is a costume.

**B. Before and after, one bar.** Two columns. Left, recessed, Muted: “Last week” / “Around 80, I think.” Right, the set row in Text: “Bench” / “80 kg × 8” / “Difficulty 7, same as last time.” Copy:

- Overline: `Same bar`
- H2: `Before, a guess.` / `After, 80 kg × 8.`
- Support: `The app opens on the last set. You add a rep if you earned one. That is the whole product.`

This is honest, because it doesn’t borrow a percentage. It is also a diagram of a sentence the wheels can show directly, which is why it loses to C.

**C. One product moment. Recommended.** Zoom into the sentence that is currently benefit 1, and show the screen that makes it true. The wheels open on last time. The visitor sees 24, 9, and 9 already selected, and reads why each column is there. No icon tiles. The in-phone “Complete set 1/4” is the app’s button, drawn as the product, and this section does not add a second waitlist button.

- Overline: `During the set`
- H2: `Last time is` / `already there.`
- Support: `The wheels open on your last weight, reps, and difficulty. Change what changed, then get back under the bar.`
- **Weight.** Opens on last time. You only move it if the bar changed.
- **Reps.** One flick off the last set. Not a form.
- **Difficulty.** How it felt, so the percentage is honest.

Mobile: headline, phone, then the three lines as a definition list (label in Space Grotesk 14 Bold, text in Manrope 14/22 Muted), hairline dividers, no cards. Desktop: phone on the left at about 360px, copy on the right, vertically centered, max width 1080px for the pair. This section is the second and last two-tone headline.

Mockups: `mockups/moment-mobile.png`, `mockups/moment-desktop.png`.

Why C over A and B: the app is not launched, so the only honest proof is the interface. C uses a screen the site already has (`mockup-step2.png` and Figma `2030:2`). A is the right section six months after launch, with real figures and the caption “The progress screen.” B is a good line to keep in a deck. It is a weaker page section because it describes the wheels instead of showing them.

### Progress bar

**Job.** None that the surrounding sections don’t already claim.

**Does it deliver.** `ProgressSection` renders `ProgressBar` at 80%, `aria-hidden`, with no caption, no unit, and no scale. The track is correctly recessed (good material, wrong object). The section is 56px tall between two 900px sections, so the rhythm hiccups. The fill animates over one second in JavaScript; a static capture shows an empty track, which is also what the element communicates. The real visualization is already in step 3’s screenshot: session bars with +6.7%, +4.1%, −1.5%. An 80% line cannot compete with that, and it looks like a loading state.

**Rewrite.** Delete the section. Step 3 carries the chart. If a single number is wanted later, it belongs inside direction A, with a unit and a caption.

### Final CTA — “Your time is too precious to waste on guesswork.”

**Job.** Convert someone who now believes the product.

**Does it deliver.** The mechanism is right and should be protected: email field, honeypot, “No spam. Unsubscribe anytime.”, privacy link, button `Get early access`, success state “You’re on the list.” The field is recessed. The panel is glass, radius 24, which should come down to 20 to match the other cards.

The words overclaim. “A single click” is a form, not a click. “Just results” is an outcome a waitlist email cannot deliver. “Guesswork” repeats problem card 2. “100+ lifters” repeats the hero. The dialog title repeats the button.

**Rewrite.**

- Overline: `Early access`
- H2: `Be first to open it.`
- Support: `One email when it opens on iOS and Android. No payment. Leave the list whenever you want.`
- Proof, once, above the field, 14/20 Bold, Text: `100+ lifters already waiting.`
- Label: `Email`
- Button: `Get early access`
- Reassurance and privacy line: unchanged.
- Dialog title, if the hero still opens a dialog: `Your email` or `Join the list`. The button keeps the verb. The title stops repeating it.

On mobile the button stays full width inside the 420px form. On desktop it stays full width of that same narrow form, not of the viewport. The hero button hugs its label. Both are pills.

### Footer

**Job.** Legal, secondary destinations, copyright.

**Does it deliver.** It does. Ten links, hairline separators, 14px, underline, 44px targets. The copyright line is Muted-appropriate. Do not add store badges here either; the launch section above it is the one place they exist. Keeping Blog and Tools in this list is what allows the landing header to drop them.

---

## 4. Coming soon

Principle used: a control that cannot be activated does not get the height, fill, highlight, or radius of a control.

### What is live

On 390×844 the hero is exactly one viewport (the section is `min-height: 100svh` and measures 844px). Inside it:

- Button “Get early access”, y 476–528, 203×52, radius 16, lime, glow.
- “COMING SOON”, lime, uppercase.
- “App Store”, y 610–662, **350×52**, glass.
- “Google Play”, y 674–726, **350×52**, glass.

The second badge ends 118px above the bottom edge. Both are inside the thumb zone. They are `div` elements with `role="img"`. They look like the next action. Tapping them does nothing, and the accessible name (“Coming soon on the App Store”) is not visible. The visible word “App Store” is the promise; the state is a separate label above the pair.

At 360×800 the same stack ends at y 702 of 800. At 1280×800 the pair sits at y 696, 52px above the fold, directly under the real button. At 1440×900 it sits at y 746. Desktop or mobile, the dead controls are the last thing in the first screen.

### Option 1 — A sentence in the hero, nothing else

Delete the overline and both badges. Under the pill, one line of Manrope Regular 14/22 in `#A5ADA2`:

`iOS and Android. We'll email you when it opens.`

No mark, no border, no hover. The sentence is the status. This is the whole hero treatment, at both breakpoints. It does not, by itself, tell anyone the store names.

### Option 2 — A launch section near the end. Recommended, together with option 1.

Option 1 in the hero. Option 2 after “how it works” and before the email form, so the status sits next to the commitment.

- Overline: `Where it will live`
- H2, Text, `display` / `title`: `On both stores.`
- Muted line, 18/24, weight 500: `Not yet.`
- Support: `App Store and Google Play open with early access. The list hears first.`
- Then one row (desktop) or a stack with 8px between rows (mobile). Each row is a `<p>`, not a link or a button:

```html
<p class="store">
  <!-- 16px monochrome mark, fill #A5ADA2 -->
  <span>App Store</span>
  <span class="state">Not open yet</span>
</p>
```

```css
.store {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 0;
  padding: 0;
  background: none;
  border: 0;
  box-shadow: none;
  color: #A5ADA2;
  font: 600 14px/22px Manrope, sans-serif;
  cursor: default;
  pointer-events: none;
}
.store .state { font-weight: 400; }
.store .state::before { content: "·"; margin-right: 8px; }
```

States:

- Default: as above. No hover, no focus ring, because it is not in tab order.
- There is no pressed state and no disabled-button state. `aria-disabled` on a paragraph is noise; the visible “Not open yet” is the state.
- When a store is actually live, this row becomes a real anchor with the official badge, and the launch section’s H2 changes to `On both stores.` with the muted line removed. Until that day the row does not grow to 52px “so the swap is easy.” The live badge is a different component and can replace the row later.

Desktop: the two rows sit in a row, gap 28px, left-aligned with the headline, inside the 720px column. Mobile: stacked, still content-sized, not stretched to the screen width. A stretched row becomes a button again.

### Option 3 — Ghost badges that keep the store shape

Outline only, 40% opacity, cursor default, the words “Coming soon” inside the badge, no glow. This is the version stakeholders usually ask for, and it fails the principle. A rounded rectangle at badge proportions is a button silhouette even at 40% opacity, and on mobile a full-width silhouette still catches the thumb. Reject it for the hero. It is also the wrong move in the launch section, where option 2 already says the store names.

### Recommendation

Option 1 plus option 2. The hero never contains a store mark. The launch section is the only place the names appear, as text, in Muted, with the state visible. The waitlist button above or below that section is the only lime control on that screen.

Mockup: `mockups/coming-soon.png`. The left panel is the live treatment. The right panel is the launch section.

Header behavior, both breakpoints: while the hero pill is inside the viewport, the header shows the logo only. When the hero pill has scrolled out, the header pill fades in. The launch section does not add a third. The final form is the same action again, which is correct at the end of the page; by then the header pill may hide or stay. Prefer it stays, so a long read never strands the thumb. Two waitlist buttons at the bottom (header and form) are acceptable. Two lime buttons in the hero are not. Zero store-shaped buttons, at any scroll position, until the apps exist.

---

## 5. Narrative and the target order

### What the page argues today

1. A slogan about boxes and results.
2. A definition of “workout tracker.”
3. Three questions about being stuck.
4. Three steps, on a lime field, with the real screens finally visible.
5. Three icons restating memory, motivation, and time.
6. An 80% bar with no label.
7. A form that promises results from an email.

The redundant cluster is 3, 5, and 6. They all mean “you will see progress,” and none of them shows the mechanism, which is sitting in step 2 of section 4: the wheels already on 24 / 9 / 9.

Trust today is one number, `100+`, printed twice, and the screenshots. There is no founder line, no quote, and no press. Do not invent any. Pre-launch, trust is the interface plus a plain sentence about when it opens. Label every phone `The app` so the sample percentages stay inside the product.

The ending CTA is in the right place. Its copy promises a result the form cannot produce. The form asks for an email and should say so.

### Target order

| # | Section | Job in the story | Approx. mobile height |
|---|---|---|---|
| 1 | Header | Logo. Pill appears after the hero pill leaves. | 64px, fixed |
| 2 | Hero | Claim, one pill, one status sentence, the wheels in view. | One screen |
| 3 | The moment | Proves the claim: last time is already in the wheels. | One screen |
| 4 | How it works | Shows where that screen sits: pick, log, read. Straight row, canvas. | ~1.4 screens |
| 5 | Why | The pain, now that the app has been seen. Three lines. | ~0.6 screen |
| 6 | Launch | Store names, visibly not buttons. | ~0.45 screen |
| 7 | Waitlist | The email. “Be first to open it.” | ~0.9 screen |
| 8 | Footer | Legal, Blog, Tools. | short |

That is about four and a half screens at 390px instead of 6.4, and the second screen is the product rather than three rhetorical questions. Desktop at 1440 should land near three screens: hero, moment beside a short how-it-works, then why + launch + form.

The hero’s primary CTA is the waitlist, at both breakpoints, from day one until the stores are live. There is no secondary CTA. “Learn more” would scroll to a section the fold can already start. Blog and Tools are not conversion paths for this page.

---

## 6. Mobile

Reviewed at 390×844 and 360×800. The layouts match; 360 is the same stack, 30px narrower, and the store rows still fit (the second ends at y 702 of 800).

**Thumb.** The real button is mid-screen. The dead buttons are where the thumb is. After the hero, nothing sticky follows, so from the problem section through the benefits section the only tappable chrome is Home / Blog / Tools in the top 64px. The fix is the header pill described above, 40px tall, inset from the right edge by 16px, clearing the 44px minimum. Do not pin a second bar to the bottom; the header is already fixed, and a bottom bar plus the form button will collide.

**Hierarchy.** The H1 at 38.78px in capitals is four lines and 161px. The recommended 38/44 sentence-case pair is two lines and about 88px, which gives the status line and the wheels room on the first screen. H2 at 29px is close to the 26px `title` token; the failure is that every section shouts at the same volume, then the lime band shouts louder. After the change, only the hero and the moment use a second color.

**Density.** Problem cards use 32px padding for two sentences and a 40px icon. Figma card padding is 20. Benefit cards add another 64px of top padding on mobile so the overlapping icon has somewhere to sit. That padding is the scroll. Card padding on this page should be 20px, gap between cards 16px, section padding 48px. The solution phones at 220px inside a 350px column are fine; the lime padding around them is what makes the section two screens.

**Scroll.** 5,378px, 6.4 viewports. The proposed order drops the benefit block (920px) and most of the problem block (1,046px down to roughly half a screen) and the 56px bar. The moment adds back about one screen, using the wheels the solution section already downloaded. Net, the page gets shorter and the product moves up.

**Type and reach together.** A 16px button label on a 52px pill is comfortable. The store row at the same 52px is what makes the mistake expensive: the largest tap target on the first screen is the one that is not a target. Full-width is reserved for the form’s submit button, inside the form, at the end.

**360 versus 390.** No separate layout bugs. The 360 header still fits Home / Blog / Tools because the landing header has no CTA. When the pill is added, drop the text links first; a 40px pill plus three links will not fit at 360. The wordmark at 24px can stay.

---

## 7. Actions

### Quick wins

These do not require a new section or a new asset.

1. **DS-09, section 4.** Remove the store badges, the “COMING SOON” overline, and the hero “100+” line. Put `iOS and Android. We'll email you when it opens.` under the button. Do this before any visual redesign. It is the broken interaction.
2. **DS-08.** Make the waitlist button a pill. Keep the glow, the 52px height, the `#101708` label.
3. **DS-01, DS-02, DS-05.** Sentence-case the H1, lime only the second line, cap the clamp at 56px, delete the 2px tick on all four H2s.
4. **DS-16 and the bar.** Delete `ProgressSection`. It has no copy and no accessible name.
5. **DS-06.** Sentence-case the step titles: “Choose your workout”, “Enter your data”, “See your results.”
6. **Close copy.** Replace “single click” and “Just results” with the early-access paragraph in section 3. Point the dialog title at the email, not at the button label.
7. **Caption the phones** `The app`, so +6.7% stays an interface sample.

### Structural

1. **Headline system, section 1.** Ship the CSS roles (`eyebrow`, `heroTitle`, `sectionTitle`, `mutedLine`) and apply the copy table. Two two-tone headlines on the page.
2. **Replace the benefits section** with the moment in section 3, direction C. Mockups are the spec.
3. **Move and compress the problem section** to the “why” strip, after how-it-works.
4. **DS-13, DS-17.** Take the how-it-works phones off the lime band and off the staircase. Straight row, canvas, 22px numerals.
5. **DS-19.** Landing header loses Blog and Tools. The pill appears when the hero pill leaves the viewport.
6. **Launch section**, option 2, between “why” and the form. Text rows, 16px marks, “Not open yet”.
7. **DS-10, DS-11, DS-12.** Stop using Feather tiles. Recessed inputs stay as they are. Rename Muted to the Figma value so the next section doesn’t pick `#C9D1C6` by accident.
8. **Hero media.** Put the set-entry screen in the empty `mockupWrapper`. The checklist video can remain under a heavier overlay or be retired; it currently teaches the wrong category.

### Do not do

- Do not draw disabled store badges in the hero, even at low opacity (option 3).
- Do not put a customer-proof percentage on the page until it is a real aggregate, captioned as such (direction A).
- Do not add a second lime button next to the hero pill.
- Do not restyle the email field into the unused `input` mixin. The live field is the one that matches Figma recessed.

---

## Screenshot index

Live captures in `screens/`. Proposals in `mockups/`. Figma references in `figma/`.

| File | What it shows |
|---|---|
| `screens/mobile-390x844-fold.png` | First screen. Capitals, lime second sentence, store rows in the thumb zone. |
| `screens/mobile-360x800-fold.png` | Same stack, narrower. |
| `screens/desktop-1440x900-fold.png` | 68px H1, empty right half, store pair under the real button. |
| `screens/desktop-1280x800-fold.png` | Store pair 52px above the bottom edge. |
| `screens/mobile-390x844-s1.png` | Problem cards. |
| `screens/mobile-390x844-s2.png` | Lime how-it-works stack. |
| `screens/desktop-1440x900-s2.png` | The staircase. |
| `screens/mobile-390x844-s3.png` | “More than tracking,” icon on card. |
| `screens/desktop-1440x900-s3.png` | Icon detached from the card, alternating sides. |
| `screens/mobile-390x844-s4.png` | The unlabeled bar. |
| `screens/mobile-390x844-s5.png` | The form. Recessed field, overclaimed headline. |
| `screens/mobile-390x844-dialog.png` | Hero dialog. Field treatment to keep. |
| `screens/metrics.json` | Computed type, color, radius, shadow, and section heights. |
| `mockups/hero-mobile.png` | Recommended hero, 390×844. |
| `mockups/hero-desktop.png` | Recommended hero, 1440×900. |
| `mockups/moment-mobile.png` | Replacement for the benefits section. |
| `mockups/moment-desktop.png` | Same, desktop. |
| `mockups/headlines.png` | The system, including the two treatments to retire. |
| `mockups/coming-soon.png` | Live badges beside the recommended launch row. |
