# Hero Spec: the Sliding Table

## Concept
A 6-slide auto-advancing hero banner carousel (`HeroCarousel`, 6.5s interval) on a light-yellow (`--sun-100` / `--sun-200`) background. Each slide pairs a Fibonacci-grid headline (columns 1–5, with one `--yellow-800` `Kaushan_Script` accent word) with a rotated (`-6deg`) top-view wooden table platter WebP cutout (`public/hero/01-the-spread.webp`..`06-drinks-and-sweets.webp`, plus `-mobile` crops) bleeding off the top and right edges in columns 6–13, accompanied by floating ingredient cutouts (`public/ingredients/scotch-bonnet.webp`). Slide 1 keeps the golden-spiral layout and is the static-first LCP image.

## Layout (desktop, 13-col grid)
- Text block: columns 1-5, headline top edge at the golden section (about 38% of hero height).
- Table scene: columns 6-13, bleeds off the top and right edges. Hero height `100svh`, minimum `55u` (440px).
- The table is a rounded rectangle at 8:5 (golden-ish rectangle) rotated -6deg, wood grain or deep-green cloth (`--green-950`) on a cream wash (`--cream-200`).
- Mobile (5-col): text on top, table below, table width 130% so it bleeds off both sides, fewer dishes (7 instead of 13).

## Dish placement: Fibonacci spiral
Work in a scene box of 13 x 8 units (aspect 8:5). Plate diameters in units follow the sequence: 1 hero plate = 5, then 3, 3, 2, 2, 1, 1... Place the hero plate at the spiral eye (about 62% across, 38% down). Following plates sit on the spiral arc, each rotated a small random-but-seeded angle (seed fixed so SSR and client match). Keep 0.3u clearance between plates. Store coordinates in `lib/hero-layout.ts` as plain data: `{ id, x, y, size, rotate, delay }`, in scene percentages.

Dish selection (13 desktop, 7 mobile). Mix colors and shapes so no two similar neighbors: Jollof Rice (hero), Suya, Pounded Yam with Egusi, Plantain, Moi Moi, Puff Puff, Akara, Fried Rice, Zobo glass, Chapman glass, Small Chops, Fish Roll, Fruit Salad. Mobile keeps the first 7 by priority.

## Timeline (about 2.6s total)
| t (s) | Beat | Technique |
|---|---|---|
| 0.0 | Page paints with final layout; table is already in its resting position in static HTML, so LCP is fast | CSS only |
| 0.1 | JS sets table offscreen and starts the intro (only if motion is allowed) | GSAP `fromTo` x/y, rotate, 1.0s `power3.out` |
| 0.5-1.9 | Dishes drop in, staggered 0.09s, scale 1.15 -> 1, opacity 0 -> 1, shadow tightens as they land | GSAP stagger, `back.out(1.2)` |
| 0.3-1.4 | Headline reveals line by line with a mask; subline and CTA follow | SplitText lines, `yPercent` 110 -> 0 |
| 1.9+ | Idle: very slow float on 3-4 dishes (2-3px, 6-9s loops), steam on hot dishes optional | CSS keyframes or GSAP yoyo |
| hover | Dish lifts 6px, shadow grows, tooltip with name and price, click opens dish sheet | Motion / CSS |
| scroll | Table parallaxes at 0.85x, dishes at 0.9x, then fades as the next section arrives | ScrollTrigger `scrub` |

## Static fallback (must exist)
No JS, reduced motion, or slow connection: render the table and all dishes in their final positions as a single optimized `WebP` image or plain `<img>` stack. Text is visible immediately. This final state is the LCP element and it must not depend on hydration.

## Asset spec (dish cutouts)
- Top-down photo or render, plate and food only, transparent background, WebP with alpha, 1000px on the long side (hero plate 1400px), under 120 KB each (hero under 200 KB).
- Same light direction (top-left) and same camera height on every dish. Shadows are added in CSS (`filter: drop-shadow`) so they stay consistent.
- Name files `public/dishes/topdown/<slug>.webp`. Record in `menu_item_image` with `kind = topdown`.
- Do **not** crop from the 60-dish collage. Generate or shoot each dish separately, then remove the background.
- Table texture: one seamless 1600px tile, under 150 KB. Provide a flat-color fallback.

## Implementation notes
- Component: `components/home/hero/` with `hero.tsx` (server, static markup), `hero-scene.client.tsx` (the animation, `"use client"`), `hero-layout.ts` (coordinates), `hero.css` (static fallback and tokens).
- Use `useGSAP` with a scoped `ref` and `contextSafe`; kill timelines on unmount. Use `gsap.matchMedia()` for the desktop/mobile layouts and the reduced-motion branch.
- Pre-set the "from" state in JS, not CSS, so content never stays hidden if JS fails.
- Dish images use `next/image` with explicit `width`/`height`; only the hero dish has `priority`.
- Pause the idle loops when the tab is hidden or the hero is offscreen (IntersectionObserver).

## Acceptance checklist
- [ ] Text starts in col 1 and the table spans cols 6-13 at 1280px; both align to the grid overlay (add a `?grid=1` debug overlay).
- [ ] Hero plate sits at the spiral eye; plates follow the layout file exactly.
- [ ] Lighthouse mobile: LCP under 2.5s, CLS under 0.05.
- [ ] Reduced motion: no movement at all, final state visible instantly.
- [ ] Resize from 1440 to 360 never leaves overlapping text and plates.
- [ ] Route change away and back does not double-run or leak timelines.
