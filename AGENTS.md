<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from `apps/web`) before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project: Nigerian Food Restaurant — Ordering Platform

A full rebuild of the existing marketing site into a real restaurant: public menu, cart, checkout, accounts, order tracking, and a kitchen/admin dashboard. Read `docs/00-PROJECT-BRIEF.md` first, then `docs/01-PLAN.md` to find the current phase.

## How you work (every task)

1. **Orient.** Read the brief and the current phase in `docs/01-PLAN.md`. State which phase and task you are doing.
2. **Load skills.** Before work, open the matching `SKILL.md` in `.claude/skills/` (table below). Several can apply to one task. Do not rely on memory when a skill exists.
3. **Plan small.** For anything over ~3 files, write a 5-10 line plan in your reply and wait for a go-ahead only if the plan changes scope, schema, or dependencies.
4. **Build in vertical slices** (DB → API → UI → test), not layer by layer.
5. **Verify.** Run `npm run typecheck && npm run lint` at minimum. Run the slice's tests. See `quality-gate`.
6. **Report.** End with: what changed, what you verified, what is left, any decision you made on the user's behalf.

## Skill routing

| If the task involves… | Load |
|---|---|
| Scoping, phase changes, handoff notes | `planning-and-handoff` |
| A bug, failing build, hydration error, wrong output | `debugging` |
| Colors, spacing, layout, type, any new component | `design-system` |
| Any movement, reveal, transition, scroll effect | `motion-and-animation` |
| The home page hero / sliding table / dish placement | `hero-table-scene` |
| Icons or illustrations | `isocons-icons` |
| Tables, migrations, queries, seeds | `database-and-schema` |
| Sign-up, login, sessions, roles, protected routes | `auth-and-accounts` |
| Menu pages, cart, checkout, order lifecycle | `ordering-cart-checkout` |
| Taking money, webhooks, refunds | `payments-flutterwave` |
| Staff/admin screens, live order board | `admin-and-kitchen` |
| Dish names, descriptions, categories, seed data | `menu-content` |
| Accessibility, performance, SEO, tests, before "done" | `quality-gate` |
| Security audit, vulnerabilities, architecture & auth checks | `security-agent` |

## Hard rules (never break these)

**Stack and repo**
- Package manager is **npm** (workspaces). The template README mentions pnpm; ignore it.
- Monorepo: app code in `apps/web`, shared UI in `packages/ui`, shared types/schema in `packages/db` (create in Phase 1). Do not add new top-level folders without updating the brief.
- TypeScript strict. No `any` without a comment explaining why. Validate every external input with Zod.
- Do not add a dependency without stating why, its size, and the alternative you rejected. Pin to a version at least two weeks old.
- Do not upgrade Next.js, React, or Tailwind as a side effect of another task.

**Data and money**
- Money is stored as **integer kobo**. Never floats. Format only at the UI edge with `Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" })`.
- Prices, totals, delivery fees and discounts are **computed on the server**. The client sends item IDs, option IDs and quantities only.
- Order lines **snapshot** name and price at purchase time. Editing the menu must never change past orders.
- Every schema change is a migration file. Never edit the database by hand or edit an applied migration.
- A payment is confirmed only after our server verifies it with Flutterwave's API. Never trust a webhook body or a browser redirect alone.
- Secrets live in `.env.local` and the host's secret store. Never commit them, never log them, never ship them to the client (`NEXT_PUBLIC_` is public).

**Brand**
- This is a full rebrand. Never hard-code a brand name, address, phone or social handle in a component; read them from `site-config.ts`. Do not invent them. Use the placeholder until the owner supplies the real ones, and delete all old-brand assets in Phase 0.

**Design**
- Layout follows the **Fibonacci grid** and color follows **60/30/10**. Both are defined in `docs/02-DESIGN-SYSTEM.md`. Use the tokens. No raw hex values or arbitrary pixel values in components.
- Text on the bright brand green must be dark ink, never white (contrast 2.84:1 fails). White text goes on the deep green only.
- Every interactive element has a visible focus state and a hit area of at least 44x44px.

**Motion**
- Animate `transform` and `opacity` only. Never animate `width`, `height`, `top`, `left`, `margin`.
- Every animation has a `prefers-reduced-motion` path that shows the final state with no movement.
- Content must be readable and the hero must paint before JavaScript loads. Animation is enhancement, not a gate.
- One animation system per job (see `motion-and-animation`). Do not mix GSAP and Motion on the same element.

**Quality**
- Never claim something works without running it. If you could not run it, say so.
- Fix root causes. Do not silence errors, add `@ts-ignore`, disable lint rules, or skip tests to get green.
- Do not leave dead code, commented-out blocks, or `console.log` in committed work.
- Do not touch files unrelated to the task. If you spot a problem elsewhere, note it in the report instead.

## Git and review
- Branch per task: `feat/…`, `fix/…`, `chore/…`. Small commits, imperative messages ("Add cart drawer").
- A task is done only when the **Definition of Done** in `docs/01-PLAN.md` is met.

## When unsure
Ask one specific question with a recommended default, e.g. "Delivery fee: flat ₦1,500 or by zone? I'd go by zone." Do not stall on small choices; pick the default, record it in `docs/01-PLAN.md` under Decisions, and keep going.
