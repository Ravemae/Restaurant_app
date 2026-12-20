# Frontend Rebuild Prompt

Paste everything below the line into your AI agent. Attach the three reference screenshots (Blynkeat, Speedy, and your current build) and the 60-dish list image. The agent should already have `AGENTS.md`, `docs/` and `.claude/skills/` from the agent kit.

---

You are rebuilding the **public frontend** of our Nigerian food ordering site. The first build is not acceptable. Read this whole brief before touching code.

## 0. Load context first
1. Read `AGENTS.md`, `docs/00-PROJECT-BRIEF.md`, `docs/02-DESIGN-SYSTEM.md`, `docs/04-HERO-SPEC.md`.
2. Load these skills before working: `design-system`, `motion-and-animation`, `hero-table-scene`, `isocons-icons`, `menu-content`, `quality-gate`. Load `debugging` if anything breaks.
3. This Next.js version has breaking changes. Read the relevant docs in `node_modules/next/dist/docs/` before writing Next-specific code.
4. **This brief overrides** any conflicting line in those docs. When you finish, update the docs to match (see section 11).

## 1. What was wrong with the first build (audit it, do not repeat it)
Look at the current build and confirm each of these in a short written audit (5-10 lines) before you start:
- The page background is **dark green**. The brief says the dominant color (about 60%) is **light yellow**. Green is the secondary (about 30%).
- The hero shows **empty cream circles with broken-image icons**. No dish photos exist, so nothing looked like food. A site that sells food must show food.
- The hero is a single static layout. We want a **moving banner carousel** (section 4).
- The heading is one giant, heavy, generic line ("Fresh Nigerian Food") with a subline that repeats itself ("Fresh Nigerian Food, Delivered").
- There is **no personality**: one font family, no script accent, no ingredients, no texture, no rhythm between sections, no creativity.
- The page is just a hero. The sections we asked for are missing.

## 2. Goal
A homepage that makes someone hungry in 3 seconds and sends them to `/menu` to order. It should feel like a premium, warm, modern Nigerian restaurant brand, as polished as the references, and clearly more alive than a template.

## 3. Reference styles (take the ideas, do not copy)
Study the attached screenshots and take these specific things:

**Blynkeat (editorial, appetizing)**
- A large, **top-down plate that bleeds off the edge of the viewport at an angle**, sitting on a rotated cloth or surface.
- Headline in a big sans with **two or three words swapped into an expressive italic or script in the accent color**.
- Soft warm gradient background with faint, blurred ingredient shapes behind the content.
- **Floating loose ingredients** (tomato, garlic) scattered around the plate, with a gentle drift.
- A small row of facts (opening hours, one or two real stats), a round cart button, and a "Call now" style pill in the header.
- A thin hand-drawn style line looping behind the content for movement.

**Speedy (clean, commerce-ready)**
- A **row of circular category chips** with a food image in each and arrows to scroll.
- **Promo-style cards in solid brand colors** (yellow, cream, green) where the dish image bleeds off the right edge and the text sits on the left with a button.
- Generous whitespace, clear section titles with a "View all" link, restaurant/dish cards with small badges ("Top rated", "Trending", "New").
- A tidy mobile layout that keeps the same story in one column.

We are **not** copying their colors. Our colors are in section 5.

## 4. Page structure (this exact order)
1. **Header** (sticky, light-yellow glass blur): logo placeholder, links (Home, Menu, About, Reserve, Contact), search icon, cart button with live count, account icon, and one yellow "Order now" button. Mobile: logo, cart, menu sheet. The cart opens a drawer.
2. **Hero banner carousel** (moving, section 4.1).
3. **Marquee strip**: a slow, continuous ticker of dish names alternating sans and script, with small Isocons between them. Pauses on hover, static under reduced motion.
4. **Dish kinds** (categories): horizontal scrolling row of large circular chips, each with a top-down dish cutout, the category name, and an item count. Arrow buttons plus swipe. Each links to `/menu/[category]`.
5. **Our top pick**: one big feature card (golden rectangle) for the best-selling dish with a large cutout bleeding off the edge, a script label "Our top pick", name, short description, price, spice level, "Add to cart" (yellow) and "See details". Next to it, a column of 2-3 small **promo cards** (yellow, green, cream) for other favorites or a combo, in the Speedy style.
6. **How it works**: 4 steps with Isocons illustrations (Browse, Add to cart, Pay, Track/Enjoy) connected by a line that draws itself on scroll. This section sits on a **green band** with white text on `--green-700`.
7. **Menu preview**: category tabs, then a grid of 8 dish cards (cutout on a tinted disc, name, one-line description, price, spice, quick add). Last element is a big yellow button **"See the full menu"** that goes to `/menu`.
8. **Social proof**: 3 testimonial cards. Use real quotes only; if none exist, build the component with clearly marked sample content and flag it in the report. Never invent numbers like "15k+ customers".
9. **Visit and reserve**: opening hours, address, map, phone/WhatsApp, "Reserve a table" button. Pickup / Delivery / Dine-in shown as three Isocons tiles.
10. **Footer** on `--green-950`: links, hours, socials, small print.

### 4.1 Hero banner carousel (the centerpiece)
A full-viewport hero with **6 slides that move on their own**. Each slide pairs a headline with a **top-view table platter image** for that food kind.

| # | Slide | Kicker | Headline (sans + one script word) | Platter content |
|---|---|---|---|---|
| 1 | Welcome | `Welcome` | "Real Nigerian food, *delivered* to your door" | The full spread: jollof, suya, plantain, moi moi, puff puff, chapman |
| 2 | Rice and grains | `Rice and grains` | "Smoky jollof, *party-style*" | Jollof, fried rice, plantain rice, ofada with ayamase |
| 3 | Swallows and soups | `Swallows and soups` | "Soups made *slow*" | Pounded yam, eba, amala with egusi, ogbono, okro, efo riro |
| 4 | Grills and suya | `Grills and suya` | "Fire, pepper and *yaji*" | Suya, nkwobi, kebab, kilishi, roasted yam, bole |
| 5 | Small chops | `Small chops` | "Little bites, *big* flavor" | Puff puff, akara, samosa, spring rolls, meat pie, moi moi |
| 6 | Drinks and sweets | `Drinks and sweets` | "Cool drinks, *sweet* endings" | Zobo, chapman, kunu, palm wine, banana cake, fruit salad |

(The italic words above are the script-font words, in the accent color.)

Layout per slide, on the 13-column Fibonacci grid:
- Text: columns 1-5. Kicker (small caps, letter-spaced), headline (sans, bold, 2-3 lines max), one sentence of copy (max 18 words, different on every slide), two buttons: yellow **"Order [kind]"** linking to that category, and a green outline **"See the menu"**.
- Platter: columns 6-13, a **rotated table (-6deg) with the food on it, seen from directly above**, bleeding off the top and right edges like the Blynkeat reference.
- Ingredients (peppers, tomatoes, onions, plantain slices, thyme) float around the platter at different depths and drift slowly. They parallax a little with the mouse on desktop.
- Bottom-left of the hero: a small facts row (open hours, "Pickup - Delivery - Dine-in").
- Bottom center: slide indicators. Each indicator is a pill that **fills as a timer** for the active slide.

Behavior:
- Auto-advances every **6.5s**. Pauses on hover, focus, and when the tab is hidden. Swipe on touch, left/right arrow keys, and visible previous/next buttons.
- **First load intro:** the table slides in from the right and the food lands on it (see `docs/04-HERO-SPEC.md`). After that, slide changes use a shorter transition.
- **Slide change:** outgoing platter slides left while rotating slightly; the incoming platter slides in from the right and settles. Headline lines mask-reveal upward, the script word arrives last with a soft pop, buttons fade up. The background wash shifts subtly between light-yellow tones.
- Ingredients differ per slide (grills show peppers and onions; drinks show lime and ginger).
- Accessibility: `role="region"`, `aria-roledescription="carousel"`, each slide `aria-label="2 of 6"`, live region off while auto-playing and on when paused, all controls keyboard reachable. **With `prefers-reduced-motion`: no auto-advance, no movement, instant swap.**
- Performance: slide 1's platter is the LCP image (`priority`, correct `sizes`, WebP). Preload slide 2 only; lazy-load slides 3-6. No layout shift. Slide 1 must be fully visible before JavaScript runs.
- Mobile: text first, platter below at 130% width bleeding off both sides, ingredients reduced to 3, platter uses the `-mobile` crop.

Implement with a controlled index plus GSAP timelines (GSAP handles the choreography). You may add Embla only if you need its touch physics; justify it in one line if you do. Do not mix two animation libraries on the same element.

## 5. Color: 60 / 30 / 10 (corrected)
| Role | Share | Tokens |
|---|---|---|
| **Primary: light yellow** | 60% | `--sun-50 #fffef2`, `--sun-100 #fffbd1` (page background), `--sun-200 #fdf9b4` (alternate sections, cards, our swatch), `--sun-300 #f7ee85` (rare, hover fills) |
| **Secondary: green** | 30% | `--green-500 #0fb210` (our swatch; icons, badges, chips), `--green-700 #0a6b17` (white-text surfaces, secondary buttons, how-it-works band), `--green-950 #0a2e14` (footer, table cloth in photos) |
| **Accent: yellow** | 10% | `--yellow-500 #f9ce18` (our swatch; primary CTAs, price highlights, active states), `--yellow-600 #d9ae00` (hover/pressed), `--yellow-800 #9a6200` (script words on light backgrounds, see below) |
| **Neutrals** | as needed | `--ink #101a10`, `--ink-soft #4a5a4a`, `--line #ece6a6`, `--white #ffffff` |
| **Micro accents** | under 3% total | `--spice #e36c1c` (spice badges, "hot" tags), `--lime #93e31c` ("new" badges). Never large areas. |

Rules:
- The page background is **light yellow** (`--sun-100`), visibly yellow, not white. Alternate sections between `--sun-100` and `--sun-200`. Cards use `--sun-50`.
- Dark green is only for the footer, the how-it-works band, and small elements. **Never a dark green hero.**
- Text on bright green or yellow is `--ink`. White text only on `--green-700` or `--green-950`.
- **Script words:** bright yellow on light yellow is unreadable (contrast about 1.4:1). So script words use `--yellow-800` on light backgrounds and `--yellow-500` on green backgrounds. Verify at least 4.5:1 with a script and record the numbers.
- One yellow primary CTA per viewport. If yellow covers more than about 10% of a screen, reduce it.

## 6. Typography
Load with `next/font/google`, `display: swap`, subset latin, CSS variables:
- **Display and headings (sans):** `Bricolage_Grotesque` (weights 600-800). Tight tracking on large sizes.
- **Body and UI (sans):** `DM_Sans` (400, 500, 700).
- **Script accent (cursive):** `Kaushan_Script`. Fallback options if it feels off: `Yellowtail`, `Caveat_Brush`. Pick one and keep it.

Script rules: 1 to 3 words per heading, never body text, never all caps, minimum 34px, a slight -3deg tilt allowed, and an optional brush-stroke underline SVG beneath. Sizes follow the Fibonacci scale: 13, 21, 34, 55, 89. Headings use `clamp()` and never exceed 3 lines on desktop. Keep the 55-character line limit for display text.

## 7. Layout and spacing
Fibonacci rules from `docs/02-DESIGN-SYSTEM.md` still apply: spacing only from 8/16/24/40/64/104/168/272, 13-column desktop grid (8 tablet, 5 mobile), 5:8 or 8:13 splits (never 50:50), radius 8/13/21. Add the `?grid=1` overlay if it is not there yet. Vary section rhythm: alternate background tone and alternate which side the visual sits on. No two consecutive sections may look alike.

## 8. Images and assets (critical)
- **Every dish and platter must be a real image.** No empty circles, no gray boxes. A separate prompt file (`02-IMAGE-GENERATION-PROMPTS.md`) defines the images. They go in:
  - `public/hero/platters/` (6 platters plus `-mobile` crops)
  - `public/dishes/topdown/` (individual dish cutouts)
  - `public/ingredients/` (floating ingredients)
  - `public/assets-manifest.json` (slug, alt text, width, height, bytes, which section uses it)
- Build a typed loader `lib/assets.ts` that reads the manifest. Components never hard-code file paths.
- **Missing images:** if a file is missing, show a graceful fallback (tinted tile, Isocons icon, name) and log a build-time warning. Add `npm run assets:check` that lists every missing or oversized file and fails CI. Never ship the broken-image look from the first build.
- Do not crop anything from the 60-dish collage image. It has baked-in labels and low resolution.
- Use `next/image` with explicit dimensions, `sizes`, blur placeholders, and `priority` only for slide 1's platter.
- Apply `filter: drop-shadow(...)` in CSS for cutout shadows so they stay consistent.

## 9. Components to build (all with every state)
Header, cart drawer, hero carousel, marquee, category chip row, dish card, top-pick card, promo card, how-it-works step, section heading (with script word), button (yellow, green, ghost), badge, spice meter, quantity stepper, toast, footer, skeleton loaders. Use Isocons (see `isocons-icons`) for illustrative icons and `lucide-react` only for tiny UI glyphs. Pick one Isocons direction (top) and one stroke width for the whole site.

## 10. Data
Read categories and dishes from the database if Phase 2 is done. If not, create `lib/mock-menu.ts` with the **same TypeScript shape as the schema** (`docs/03-DATA-MODEL.md`) and the 60 dishes from `docs/06-MENU-SEED.md`, clearly marked as mock, so swapping to real data changes one import. Prices are placeholders. Do not invent a brand name, stats, testimonials, or contact details; read them from `site-config.ts`, which holds placeholders until the owner supplies the real ones.

## 11. How to work
1. **Audit** the current build (section 1) and propose, in one short message, the component tree and the file changes. Continue unless you hit a blocker.
2. **Tokens first:** palette, fonts, spacing, radius, motion tokens in `globals.css`. Show a token page at `/dev/tokens` (dev only) that renders every color with its contrast ratios and every type style.
3. **Static first:** build the whole homepage with final content and images, no animation, and check it at 390, 768, 1280 and 1920 px.
4. **Hero carousel** next, then the rest of the sections.
5. **Motion pass last:** text reveals on every section heading (line mask, script word last), card hover lifts, ingredient drift, marquee, scroll-drawn how-it-works line, add-to-cart fly-to-cart. Follow `motion-and-animation`.
6. After each step run `npm run typecheck && npm run lint && npm run build`, take screenshots, and compare against the references.
7. Update `docs/02-DESIGN-SYSTEM.md` (60% is light yellow; new tokens and fonts), `docs/04-HERO-SPEC.md` (now a 6-slide carousel; keep the golden-spiral placement for slide 1), and `docs/01-PLAN.md`. Append to `docs/HANDOFF.md`.

## 12. Acceptance criteria
- [ ] First paint at 1280px: light-yellow dominant, a rotated top-view table with real food bleeding off the right edge, text aligned to column 1, headline with a script accent word.
- [ ] No dark-green hero. No empty circles. No broken images anywhere.
- [ ] All 10 sections present, in order, and "See the full menu" leads to `/menu`.
- [ ] Carousel: 6 slides, auto-advance with progress pills, pause on hover/focus/hidden tab, swipe, arrows, keyboard, reduced-motion path verified by toggling the OS setting.
- [ ] 60/30/10 holds in a screenshot of every section; every script word passes 4.5:1.
- [ ] Fibonacci spacing only; `?grid=1` overlay shows alignment.
- [ ] Lighthouse mobile on `/`: performance 90+, LCP under 2.5s, CLS under 0.05; accessibility 95+.
- [ ] Works at 360px with no horizontal scroll. Axe shows no serious issues.
- [ ] `npm run assets:check` passes.

## 13. Final report format
```
Audit findings: …
What I built: <sections + components>
Images: <present / missing, from assets:check>
Checks run: <commands + results, Lighthouse numbers, contrast numbers>
Screenshots: <paths at 390/768/1280/1920>
Not done / needs the owner: <brand name, real prices, photos, testimonials, contact details>
```
Do not claim anything works unless you ran it.
