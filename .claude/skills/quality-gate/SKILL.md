---
name: quality-gate
description: The checks that must pass before any task is called done: typecheck, lint, tests, accessibility, performance budget, SEO, security basics, responsive and reduced-motion review. Use at the end of every task, before any commit or PR, when asked to "review", "audit", "test", "optimize", "is this ready", or when working on accessibility, Lighthouse scores, unit/e2e tests, metadata or sitemaps.
---

# Quality Gate

Run the relevant sections, paste real results in the report, and be honest about anything not run.

## 1. Automated (always)
```
npm run typecheck && npm run lint && npm run build
npm test                      # Vitest unit/integration
npx playwright test           # e2e for the touched flow
```
Fix failures at the cause. Never skip, `.only`, or loosen a test to pass.

## 2. Testing strategy
- **Vitest:** pricing, status machine, Zod schemas, webhook signature, utilities.
- **Integration:** route handlers and server actions against a test database.
- **Playwright e2e (critical paths):** browse menu -> add 3 dishes with options -> checkout as guest -> test payment -> see confirmed order; login and role redirects; admin moves an order through statuses and the customer page updates; mobile viewport run of the same paths.
- Add a regression test with every bug fix.

## 3. Accessibility (WCAG 2.2 AA)
Keyboard-only walkthrough of each new screen; visible focus; logical heading order; labels on all inputs; errors linked with `aria-describedby`; live regions for cart and status changes; color contrast per `docs/02-DESIGN-SYSTEM.md`; 44x44 hit areas; zoom to 200% without loss; screen-reader pass on cart and checkout; `prefers-reduced-motion` honored. Run axe (Playwright) with zero serious issues.

## 4. Performance budget (mobile, throttled 4G, mid-range Android profile)
LCP under 2.5s · CLS under 0.05 · INP under 200ms · route JS under 170 KB gzipped for public pages · hero images under the sizes in the hero spec. Use `next/image`, `next/font`, dynamic import for GSAP/admin code, no layout shift from late fonts or images. Lighthouse mobile score at least 90 on `/`, `/menu`, `/dish/[slug]`.

## 5. SEO and metadata
Unique title and description per route, Open Graph images, `Restaurant` and `Menu`/`MenuItem` JSON-LD (name, description, price in NGN), canonical URLs, `sitemap.xml`, `robots.txt`, semantic HTML, readable slugs. Admin and account pages `noindex`.

## 6. Security
Zod on every input; authorization on every action; no secrets in client bundles (search the build output for key prefixes); rate limiting on auth and checkout; security headers (CSP, HSTS, frame-ancestors, referrer policy); dependency audit (`npm audit`) reviewed; webhook signature verified; uploads type- and size-limited.

## 7. Visual and motion review
Screenshots at 360, 768, 1280 and 1920; light and dark; `?grid=1` overlay check; reduced-motion toggle; slow-CPU throttle (4x) on animated pages; no console errors or warnings.

## 8. Report template
```
Checks run: <commands + results>
Not run (and why): …
Accessibility: <axe result / manual notes>
Performance: <LCP/CLS/INP numbers>
Known issues: …
```
