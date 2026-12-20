---
name: motion-and-animation
description: Design and implement all animation, scroll effects, text reveals, page transitions, micro-interactions and loading states with GSAP, SplitText, ScrollTrigger and Motion, including performance and reduced-motion handling. Use for any request involving "animate", "reveal", "slide", "fade", "scroll effect", "parallax", "transition", "hover effect", "stagger", "loader", "cart animation", or text that should appear with motion.
---

# Motion and Animation

Motion should explain something (where things come from, what changed) or add delight at a rare moment. If it does neither, cut it.

## Tool choice (one system per job)
| Job | Use |
|---|---|
| Hero intro, multi-step timelines, text reveals, scroll-scrubbed scenes | **GSAP** (`gsap`, `@gsap/react`, `ScrollTrigger`, `SplitText`) |
| UI state: cart drawer, modals, toasts, tab indicator, list reorder, layout changes, presence | **Motion** (`motion/react`) |
| Simple hover, focus, color, small loops | **CSS** transitions / keyframes |
| Scroll-linked reveal with no logic | CSS scroll-driven animations where supported, else ScrollTrigger |
Verify current package names, versions and licensing before installing; pin versions at least two weeks old. Never use two libraries on the same element.

## Motion tokens (put in CSS variables and a `lib/motion.ts` object)
- Durations: `fast 0.21s`, `base 0.34s`, `slow 0.55s`, `scene 0.89s` (Fibonacci-flavored).
- Easings: `out: power3.out / cubic-bezier(.22,1,.36,1)`, `inOut: power2.inOut`, `pop: back.out(1.2)` (only for landings).
- Stagger: `0.055s` for words, `0.089s` for cards and dishes.
- Distances: reveal travel 21px (small) or 34px (large); never more than 55px.

## Text reveal recipes
1. **Line mask reveal** (headlines): `SplitText.create(el, { type: "lines", mask: "lines", autoSplit: true })`, then `from(lines, { yPercent: 110, duration: .89, ease: out, stagger: .089 })`.
2. **Word fade-up** (body lead): split words, `from(words, { opacity: 0, y: 13, stagger: .055 })`.
3. **Character cascade** (one short word, e.g. a price or badge): split chars, `stagger: .021`. Use rarely.
4. **Number count-up** (prices, stats): animate a number tween, format with `Intl`, `aria-label` holds the final value.
Always: revert the split on cleanup (`split.revert()`), set `aria-label` on the original element if splitting by characters, and re-split on resize (`autoSplit`).

## Implementation rules
- Use `useGSAP({ scope: ref })` and `contextSafe` for handlers; everything created is auto-cleaned. Guard against React strict-mode double invocation.
- Wrap in `gsap.matchMedia()`: branch for `(prefers-reduced-motion: no-preference)` and for reduce. The reduce branch sets the final state instantly (`gsap.set`) or does a 0.01s opacity fade at most.
- Set "from" states in JS, never in CSS, so content shows if JS fails.
- Animate `transform` and `opacity` only. For heavy elements use `will-change: transform` during the animation and remove it afterward.
- Call `ScrollTrigger.refresh()` after fonts and images settle. Kill triggers on unmount. Use `once: true` for reveals that should not replay.
- Do not animate above-the-fold LCP content in a way that delays its first paint. Fade or slide **after** it is already visible, or animate a layer above it.
- Pause infinite loops when offscreen or when the tab is hidden.
- Mobile: halve distances and stagger counts; skip parallax.

## Catalog of project animations
Hero table + dishes (see `hero-table-scene`) · headline line reveals on every section · dish card hover lift · add-to-cart: dish thumbnail flies to the cart icon, icon bumps, count ticks · cart drawer slide + item layout animation · quantity stepper pop · order status stepper fill · page transition (fade + 13px rise) · skeleton shimmer · success check draw on order confirmation.

## Review checklist
- [ ] 60fps in the Performance panel on a throttled CPU (4x). No layout thrash.
- [ ] Reduced-motion path verified by toggling the OS setting.
- [ ] No console warnings; no orphaned ScrollTriggers after navigating away and back.
- [ ] Nothing important is hidden if JS is disabled.
- [ ] Total motion on screen at once is calm: at most 2 things moving after the intro finishes.
