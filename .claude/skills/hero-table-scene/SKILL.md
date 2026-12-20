---
name: hero-table-scene
description: Build and maintain the home-page hero where a top-view table slides in and dishes land on it along a Fibonacci spiral, aligned to the text column. Use for anything touching the home hero, the sliding table, dish placement, hero layout coordinates, the static fallback, hero performance or LCP, or dish cutout assets.
---

# Hero Table Scene

Authoritative spec: `docs/04-HERO-SPEC.md`. Read it fully. Also load `design-system` and `motion-and-animation`.

## Build order
1. **Static first.** Server component renders the final state: text in columns 1-5, table plus dishes in columns 6-13, all in place. Verify it looks finished with JavaScript disabled. This is the LCP element.
2. **Layout data.** `lib/hero-layout.ts` exports an array of `{ id, slug, x, y, size, rotate, delay, priority }` in scene percentages. Generate positions with a small script that places plates on a golden spiral (r = a·φ^(2θ/π)) inside the 13x8 box, then commit the numbers as plain data. Keep a separate `mobile` array. Seed any randomness.
3. **Assets.** Transparent top-down WebP cutouts per the asset spec. Until real photos exist, use placeholder discs with the correct sizes so layout work is not blocked, and track the missing assets in `docs/HANDOFF.md`.
4. **Animate.** Client component adds the GSAP timeline described in the spec. Use `gsap.matchMedia()` for desktop, mobile, and reduced motion.
5. **Align.** Turn on `?grid=1`. Headline left edge on column 1, table starts at column 6, hero plate at the spiral eye. Fix by editing tokens or layout data, not by nudging with random pixels.
6. **Interaction.** Hover lift + tooltip (name, price). Click or Enter opens the dish sheet. Each dish is a real `<a>` or `<button>` with an accessible name; tab order follows the visual spiral from big to small.
7. **Scroll.** ScrollTrigger parallax with `scrub`, desktop only. Table fades as the next section enters.

## Gotchas
- Do not hide the hero or the table with CSS before JS runs.
- `next/image` for every dish; set `sizes` to the rendered size; only the hero plate gets `priority`.
- Seeded rotation and positions must match on server and client (hydration).
- Idle floats must pause when offscreen (`IntersectionObserver`) and in hidden tabs.
- Decorative dish images that duplicate the text menu use `alt=""` with the interactive wrapper carrying the label; do not read 13 dishes aloud before the headline.
- On route change, kill the timeline; on return, run the intro once per session (`sessionStorage` flag in a try/catch) and show the static final state on repeat visits.

## Done when
The acceptance checklist in `docs/04-HERO-SPEC.md` is fully ticked, with a Lighthouse mobile screenshot (LCP, CLS) pasted in the report.
