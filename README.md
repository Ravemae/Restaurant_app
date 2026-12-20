# Nigerian Kitchen — Online Food Ordering Platform

A full-stack Nigerian food restaurant ordering platform built with **Next.js 16 (App Router, Turbopack)**, **React 19**, **Tailwind CSS v4**, **Drizzle ORM + PostgreSQL (Neon)**, **Better Auth**, and **Flutterwave v3**.

> **Package manager:** Use **`npm`** (workspaces). Do not use `pnpm`.

---

## What Has Been Built (Phases 0–9 Complete)

| Phase | Feature | Highlights |
|---|---|---|
| **0** | Audit & Strip | Removed legacy marketing sections and old brand assets behind `apps/web/lib/site-config.ts`. Added `.env.example`. |
| **1** | Foundation | `@workspace/db` (Drizzle + Postgres), Zod env validation, 60/30/10 cream/green/yellow design tokens + Fibonacci grid (`packages/ui/src/styles/globals.css`), base UI kit. |
| **2** | Data & Menu | Full 24-table relational schema (`auth`, `catalog`, `commerce`, `operations`), idempotent 60-dish seed, `/menu`, `/menu/[category]`, and `/dish/[slug]`. |
| **3** | Home & Hero | Full-bleed `HeroCarousel`, `DishKinds`, interactive 5-dish `TopPickSection` carousel, DB-backed `PromoBannerStrip`, `HowItWorks`, `MenuPreview`, `SocialProof`, `VisitReserve`. |
| **4** | Cart & Checkout | Option-aware `CartProvider` + `CartDrawer`, `/cart`, 3-section `/checkout`, server-side integer-kobo pricing (`POST /api/cart/price`, `POST /api/checkout`), Nigerian `+234` phone normalization, order snapshots. |
| **5** | Auth & Accounts | Better Auth (`1.7.31`) + Drizzle adapter, email/password + optional Google OAuth, Next.js 16 `proxy.ts` guards, `/login`, `/register`, `/account` (profile, saved addresses, order history), guest-order-by-email linking, HMAC-SHA256 guest order tokens. |
| **6** | Payments | Flutterwave v3 hosted payments (`POST /api/payments/initiate`), signed webhook (`POST /api/webhooks/flutterwave`), server-side API verification fallback on `/api/orders/[number]/status`, idempotent confirmation, admin reconcile & refunds. |
| **7** | Tracking & Notifications | Live SSE order tracking (`GET /api/orders/[number]/stream`), progress timeline on `/order/[number]`, Resend email helpers with HTML escaping, 1-tap WhatsApp support link. |
| **8** | Admin & Kitchen | `clearAdmin`-inspired back-office in brand colors: `/admin` analytics + 7-day CSV export, `/admin/orders` live SSE kitchen board + print view + reconcile, `/admin/menu` inline ₦ pricing & availability toggle, `/admin/operations` zones/promos/hours/user roles. |
| **9** | Polish & Security | `security-agent` skill, HTTP security headers (`next.config.ts`), rate limiting (`rate-limit.ts`), upgraded `next@16.5.3` / `better-auth@1.7.31` / `zod@4.6.7` / `vitest@3.2.7`, `robots.txt`, dynamic `sitemap.xml`, `Restaurant` & `MenuItem` JSON-LD, branded `404`/`error` pages, sticky dish photo + pack size selector + sticky order bar, GPU scroll/entrance/button animations with `prefers-reduced-motion`. |

All **60 dishes** are currently enabled in Neon with realistic **sample test prices** (integer kobo) — editable anytime in `/admin/menu`.

---

## Tech Stack & Monorepo Layout

```text
.
├── apps/web/                 # Next.js 16 App Router app (public store, /account, /admin, API routes)
├── packages/db/              # Drizzle schema, migrations, seed, commerce/auth/admin helpers, Vitest tests
├── packages/ui/              # Shared Tailwind v4 theme tokens (globals.css), UI primitives, Isocons
├── packages/eslint-config/   # Shared ESLint configuration
├── packages/typescript-config/ # Shared strict TypeScript configs
├── docs/                     # Project brief, master plan (01-PLAN.md), data model, handoff notes
├── .agents/skills/           # Workspace agent skills (including security-agent)
└── .claude/skills/           # Repo-level skill docs
```

### Hard Architecture Rules
- **Money:** Stored in **integer kobo** everywhere. Formatted only at the UI edge (`Intl.NumberFormat("en-NG")`).
- **Pricing:** Always computed server-side from DB rows (`priceCartFromDb`). Client sends IDs, option IDs, and quantities only.
- **Payments:** Never trust a webhook body or redirect `?status=` alone. Orders confirm only after our server verifies directly with Flutterwave's API.
- **Auth:** Defense in depth (`proxy.ts` + server `requireRole`/`requireApiAdmin` + data-layer `userId` scoping).
- **Motion:** Animate `transform` and `opacity` only, with `prefers-reduced-motion` support.

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Create `.env.local`** at the repo root from `.env.example`:
   ```env
   DATABASE_URL=              # Neon pooled connection string
   DATABASE_URL_DIRECT=       # Neon direct connection string
   BETTER_AUTH_SECRET=        # 32+ char random secret
   BETTER_AUTH_URL=http://localhost:3000
   GOOGLE_CLIENT_ID=          # optional (enables Google sign-in)
   GOOGLE_CLIENT_SECRET=      # optional
   FLW_PUBLIC_KEY=            # Flutterwave Test public key
   FLW_SECRET_KEY=            # Flutterwave Test secret key
   FLW_SECRET_HASH=           # Webhook secret hash (match Flutterwave Dashboard)
   FLW_API_VERSION=v3
   RESEND_API_KEY=            # optional (enables confirmation/status emails)
   NEXT_PUBLIC_BRAND_NAME=    # optional display name override
   ```
3. **Run database migrations & seed (if using a fresh DB):**
   ```bash
   npm run db:migrate --workspace=@workspace/db
   npm run db:seed --workspace=@workspace/db
   ```
4. **Start the dev server:**
   ```bash
   npm run dev --workspace=web
   ```
5. **Promote your first admin user** (after registering at `/register`):
   ```sql
   UPDATE "user" SET role = 'admin' WHERE email = 'you@example.com';
   ```

---

## Useful Commands

```bash
npm run dev --workspace=web                    # Start local Next.js dev server
npm run build                                  # Production build (Turbopack)
npm run typecheck --workspaces --if-present    # Strict TypeScript check across workspaces
npm run lint --workspaces --if-present         # ESLint across workspaces
npm test --workspace=@workspace/db             # Vitest unit tests (pricing, auth, payments)
npm run assets:check                           # Verify WebP asset manifest & size budgets
```

---

## What Is Left for the Team (Phase 10: Launch Checklist)

- [ ] **Re-enable opening-hours enforcement:** Restore the `hours.isClosed` / `opens–closes` check in `packages/db/src/commerce/orders.ts` (`isShopOpenNow`), which is temporarily bypassed for late-night checkout testing.
- [ ] **Replace placeholder brand info:** Update restaurant name, street address, phone, WhatsApp number, email, and social handles in `apps/web/lib/site-config.ts` and `NEXT_PUBLIC_BRAND_NAME`.
- [ ] **Set real menu prices & photos:** Review all 60 dish prices in `/admin/menu`, merge/hide duplicate seed items if desired (`Isi Ewu` vs `Isiewu`, `Nkwu` vs `Palm Wine`), and supply remaining dish cutouts.
- [ ] **Production environment & live webhooks:**
  - Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (live `https://` domain), `RESEND_API_KEY`, and **live** Flutterwave keys (`FLW_PUBLIC_KEY`, `FLW_SECRET_KEY`, `FLW_SECRET_HASH`).
  - Point Flutterwave webhook URL to `https://<your-domain>/api/webhooks/flutterwave`.
- [ ] **Automated tests & monitoring:** Add Playwright end-to-end tests for checkout/payment/admin transitions, configure error tracking (e.g. Sentry), enable Neon automated backups, and run a real low-value production order test.
- [ ] **Run final security audit:** Trigger the `security-agent` skill before switching Flutterwave to live mode.
