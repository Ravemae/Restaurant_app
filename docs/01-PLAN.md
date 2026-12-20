# Master Plan

Update the status column and the Decisions log as you go. One phase at a time. Do not start a phase until the previous phase's exit check passes.

## Definition of Done (applies to every task)
- Typecheck, lint and tests pass. New logic has tests.
- Works at 360px, 768px and 1280px widths.
- Keyboard-only usable; focus visible; images have alt text.
- Motion has a reduced-motion path.
- No raw colors or off-scale spacing. No console errors. No secrets committed.
- The report states what was verified and how.

## Phases

| # | Phase | Output | Exit check | Status |
|---|---|---|---|---|
| 0 | **Audit and strip** | Remove gym/swim/events/scan-menu sections and all old-brand assets (Clubhouse logos, signage, name, address, phones, social handles) behind a single `site-config.ts` placeholder. Keep header/footer shells. Fix the pnpm/npm mismatch in README. Add `.env.example`. | `npm run build` passes on the stripped app | done |
| 1 | **Foundation** | `packages/db` (Drizzle + migrations), env validation (Zod), design tokens in `globals.css` (Fibonacci spacing, 60/30/10 palette), base UI kit (button, input, dialog, toast) | A token-only demo page renders; DB migrates locally and in CI | done |
| 2 | **Data and menu** | Schema from `docs/03-DATA-MODEL.md`, seed of 60 dishes, menu read APIs/server components, category and dish pages | `/menu` lists seeded dishes from the DB; filters work | done |
| 3 | **Home page and hero** | Fibonacci-grid home page, hero table scene, text reveals, Isocons sections (how it works, categories) | Hero spec checklist passes; LCP target met; reduced motion verified | done |
| 4 | **Cart and checkout** | Cart store, drawer, options/modifiers, fulfilment choice, address and zone fee, server-side pricing | A guest can build a multi-dish cart and reach payment | done |
| 5 | **Auth and accounts** | Sign up/in, Google, sessions, profile, saved addresses, order history, role guard | Customer, staff, admin routes enforce roles; guest checkout still works | done |
| 6 | **Payments** | Flutterwave payment creation, webhook + API verification, idempotent order confirmation, failure and retry, refunds (admin) | Test-mode payment confirms an order via webhook only | done |
| 7 | **Order tracking and notifications** | Status page with live updates, confirmation email, optional WhatsApp message | Status changes reach the customer page within 5s | done |
| 8 | **Admin and kitchen** | Live order board, menu CRUD, availability toggle, hours, delivery zones, promo codes, sales summary | Staff can run a whole shift without the database console | done |
| 9 | **Polish** | Motion pass (page transitions, cart, micro-interactions), a11y audit, performance budget, SEO and metadata, error and empty states | `quality-gate` checklist fully green | done |
| 10 | **Launch** | Production env, domain, backups, monitoring, test orders end to end, runbook | One real low-value order completed on production | todo |

## Task template (copy for each task)
```
Task: <name>            Phase: <n>
Goal: <one sentence>
Skills loaded: <list>
Files expected to change: <list>
Plan: <5-10 lines>
Verification: <commands + manual checks>
Result: <filled in at the end>
```

## Decisions log
| Date | Decision | Default taken | Owner can change? |
|---|---|---|---|
| 2026-12-14 | Database | Postgres + Drizzle | yes, before Phase 1 |
| 2026-12-14 | Auth | Better Auth | yes, before Phase 5 |
| 2026-12-14 | Payments | Flutterwave (owner confirmed); API version v3 confirmed in Phase 6 (`verif-hash` + `/v3/transactions/:id/verify`) | no |
| 2026-12-14 | Animation libs | GSAP (+SplitText, ScrollTrigger) for the hero and reveals; Motion for UI state | yes |
| 2026-12-14 | Palette mapping | 60% cream, 30% green, 10% yellow | yes, swap in tokens only |
| 2026-12-14 | Brand | **Rebrand (owner confirmed).** New name, logo, contact details not yet supplied; use `site.name` placeholder, never hard-code | **needs the new name** |
| 2026-12-14 | Fulfilment | Mix of pickup, delivery zones and dine-in (owner confirmed) | no |

## Risks
- **Dish photos.** 60 consistent top-down cutouts are the biggest content risk. See `docs/04-HERO-SPEC.md` for the asset spec. Start sourcing in Phase 1.
- **Hero vs. performance.** A heavy animated hero can wreck LCP. The static first frame must be the LCP element.
- **Payments correctness.** Never trust the browser redirect. Confirm via signed webhook only.
- **Scope creep.** Anything not in a phase goes to the backlog section below.

## Backlog
Loyalty points, multi-branch, scheduled orders, tipping, reviews with photos, WhatsApp ordering bot, PWA/offline menu.
