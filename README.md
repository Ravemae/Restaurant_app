<div align="center">

<h1>🍲 Nigerian Kitchen</h1>
<p><strong>A full-stack Nigerian food restaurant &amp; online ordering platform.</strong></p>
<p>Public storefront · Interactive menu · Server-priced cart &amp; checkout · Customer accounts · Flutterwave v3 payments · Live SSE kitchen tracking · Back-office admin console</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.5.3-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 16.5.3" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" />
</p>
<p>
  <img src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL Neon" />
  <img src="https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?style=flat-square&logo=drizzle&logoColor=black" alt="Drizzle ORM" />
  <img src="https://img.shields.io/badge/Better_Auth-1.7-005302?style=flat-square" alt="Better Auth" />
  <img src="https://img.shields.io/badge/Flutterwave-v3-F5A623?style=flat-square" alt="Flutterwave v3" />
  <img src="https://img.shields.io/badge/Vitest-21%2F21_passing-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest passing" />
</p>

<p>
  <a href="#-features">Features</a> •
  <a href="#%EF%B8%8F-architecture">Architecture</a> •
  <a href="#-phase-progress">Progress</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-environment-variables">Environment</a> •
  <a href="#-team-launch-checklist-phase-10">What's Left</a>
</p>

</div>

---

> **⚠️ Package manager:** Always use **`npm`** (workspaces). Do not use `pnpm` or `yarn`.

---

## ✨ Features

### 🛍️ Customer Storefront
- **Editorial Home Page (`/`)** — Full-bleed `HeroCarousel` with transparent overlaid navigation, `DishKinds` category scroller with staggered wave reveals, interactive 5-dish **`TopPickSection`** carousel (GPU crossfade, zero layout shift), DB-backed `PromoBannerStrip`, `HowItWorks`, `MenuPreview`, `SocialProof`, and `VisitReserve`.
- **Full Menu & Filtering (`/menu`, `/menu/[category]`)** — 60 seeded Nigerian dishes across 8 categories with sticky desktop filter sidebar, mobile bottom filter sheet, search, dietary tags, spice meters, and 30-per-page pagination.
- **Dish Detail Pages (`/dish/[slug]`)** — Sticky desktop photo column while options scroll, optional Pack Size selector (`Regular` / `Medium Pack` / `Large Pack`), modifier groups, kitchen notes, and a pinned **Add to Cart** bar.
- **Cart & 3-Section Checkout (`/cart`, `/checkout`)** — Slide-out `CartDrawer`, fulfilment options (**Pickup**, **Delivery Zones**, **Dine-In**), promo codes, Nigerian `+234` phone normalization, and **100% server-side integer-kobo pricing**.

### 🔐 Auth & Accounts
- **Better Auth (`1.7.31`)** wired directly to Drizzle PostgreSQL (`user`, `session`, `account`, `verification`).
- Email/password login + optional **Google OAuth** (enabled automatically when env keys are set).
- **Guest checkout always works** — unguessable HMAC-SHA256 `?token=` links protect guest `/order/[number]` receipts, and registering later with the same email **automatically links past guest orders**.
- **`/account`** — Profile editing, saved delivery addresses CRUD, and full order history.

### 💳 Payments & Real-Time Tracking
- **Flutterwave v3** hosted payments (`card`, `banktransfer`, `ussd`) with unique `tx_ref` per attempt/retry.
- **Defense-in-depth confirmation** — Orders confirm **only** after our server verifies directly with Flutterwave's API (never from a webhook body or redirect `?status=` alone). Works seamlessly both via signed webhooks (`POST /api/webhooks/flutterwave`) in production and via server-side API verification fallback on `localhost`.
- **Live SSE Order Tracking (`/order/[number]`)** — Server-Sent Events push kitchen status updates within seconds, paired with Resend confirmation/status email helpers (HTML-escaped) and a 1-tap WhatsApp support link.

### 🧑‍🍳 Admin & Kitchen Back-Office
Inspired by modern analytics dashboards and styled in the restaurant's **60/30/10 cream / deep-green (`#0a2e14`) / warm-yellow (`#f5c800`)** palette:
- **`/admin`** — KPI cards (`Today's Revenue`, `Orders Today`, `Active in Kitchen`, `Awaiting Payment`), 7-day sales bar chart, top dishes, fulfilment mix, recent orders, and **1-click CSV export**.
- **`/admin/orders`** — Live 4-column SSE **Kitchen Board** (`Confirmed` → `Cooking` → `Ready` → `Out for delivery`) with age badges (`10m` yellow / `20m` red), 1-tap legal transitions, payment **Reconcile** action, Web Audio chime toggle, and print view.
- **`/admin/menu`** — Searchable catalog with inline **₦ price editing**, optimistic **`isAvailable` toggles**, and **Add dish** form (`admin` only).
- **`/admin/operations`** — Delivery zone toggles, opening hours, promo code creation/toggles, and staff/admin role assignment (`admin` only).

---

## 🏗️ Architecture

```mermaid
flowchart LR
    Client["Browser / Mobile"] --> Proxy["Next.js 16 proxy.ts\n(Cookie Guard)"]
    Proxy --> App["apps/web\n(App Router + API Routes)"]
    App --> Auth["Better Auth\n(Sessions & Roles)"]
    App --> Pricing["@workspace/db\n(Server Pricing & Order Machine)"]
    Pricing --> DB[("Neon PostgreSQL\n24 Drizzle Tables")]
    App --> FLW["Flutterwave v3\n(Payments & Verify API)"]
    App --> Resend["Resend\n(Order Emails)"]
    DB -.->|"SSE (3–4s)"| Client
```

### Monorepo Structure
```text
.
├── apps/web/                   # Next.js 16 App Router (storefront, /account, /admin, /api/*)
├── packages/db/                # Drizzle schema, migrations, seed, commerce/auth/admin, Vitest
├── packages/ui/                # Tailwind v4 design tokens (globals.css), UI kit, Isocons
├── packages/eslint-config/     # Shared ESLint config
├── packages/typescript-config/ # Shared strict TypeScript configs
├── docs/                       # Brief, master plan (01-PLAN.md), data model, handoff log
├── .agents/skills/             # Antigravity workspace skills (incl. security-agent)
└── .claude/skills/             # Project skill documentation
```

### Non-Negotiable Architecture Rules
| Rule | Implementation |
|---|---|
| **Integer Kobo Money** | Stored as integer kobo everywhere. Formatted only at UI edge via `Intl.NumberFormat("en-NG")`. |
| **Server-Side Pricing** | Client sends item IDs, option IDs & quantities only; totals computed in `priceCartFromDb`. |
| **Order Snapshots** | Line names, prices, and selected options are snapshotted at checkout so menu edits never mutate history. |
| **Payment Verification** | Webhook + redirect are hints only; order confirms after Flutterwave API verify matches `NGN` + total. |
| **Defense in Depth** | `proxy.ts` + server `requireRole`/`requireApiAdmin` + `userId`-scoped DB queries + rate limiting. |
| **GPU-Only Motion** | `transform` and `opacity` only with full `prefers-reduced-motion: reduce` support. |

<details>
<summary><strong>📡 API Route Reference (27 endpoints)</strong></summary>

| Group | Routes | Access |
|---|---|---|
| **Auth** | `GET/POST /api/auth/[...all]` | Public (rate-limited) |
| **Cart & Checkout** | `POST /api/cart/price` · `POST /api/checkout` | Public (rate-limited) |
| **Payments** | `POST /api/payments/initiate` · `POST /api/webhooks/flutterwave` | Owner/Token · Signed Webhook |
| **Order Tracking** | `GET /api/orders/[number]/status` · `GET /api/orders/[number]/stream` | Owner or HMAC `?token=` |
| **Customer Account** | `PATCH /api/account/profile` · `GET/POST /api/account/addresses` · `PATCH/DELETE /api/account/addresses/[id]` | Authenticated |
| **Kitchen (Staff+)** | `GET /api/admin/orders/stream` · `POST /api/admin/orders/[id]/transition` · `POST /api/admin/orders/[id]/reconcile` · `GET/PATCH /api/admin/settings` | `staff` / `admin` |
| **Admin Only** | `POST /api/admin/orders/[id]/refund` · `GET/POST/PATCH /api/admin/menu` · `GET/PATCH /api/admin/zones` · `GET/POST/PATCH /api/admin/promos` · `GET/PATCH /api/admin/hours` · `GET/PATCH /api/admin/users` | `admin` |

</details>

---

## 📊 Phase Progress

| Phase | Milestone | Status |
|---|---|---|
| **0** | Audit & strip legacy branding | ✅ Done |
| **1** | Foundation (`@workspace/db`, design tokens, UI kit) | ✅ Done |
| **2** | 24-table DB schema, 60-dish seed, `/menu` & `/dish/[slug]` | ✅ Done |
| **3** | Home page, hero carousel, `DishKinds`, `TopPickSection` | ✅ Done |
| **4** | Cart drawer, checkout, server-side kobo pricing | ✅ Done |
| **5** | Better Auth, roles, `/account`, guest order linking | ✅ Done |
| **6** | Flutterwave v3 payments, webhook, verify API, refunds | ✅ Done |
| **7** | Live SSE tracking, Resend emails, WhatsApp support | ✅ Done |
| **8** | Admin analytics, live kitchen board, menu & ops CRUD | ✅ Done |
| **9** | Security hardening (`security-agent`), SEO, 404/error, motion | ✅ Done |
| **10** | **Production launch & live handoff** | 🔜 Next |

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env template and fill in your credentials
cp .env.example .env.local

# 3. Migrate & seed (only needed on a fresh database)
npm run db:migrate --workspace=@workspace/db
npm run db:seed --workspace=@workspace/db

# 4. Run the development server
npm run dev --workspace=web
```

Open **http://localhost:3000** (or **/admin** after promoting your account).

### Promote Your First Admin User
Register at `/register`, then run once in Neon SQL Editor:
```sql
UPDATE "user" SET role = 'admin' WHERE email = 'you@example.com';
```

---

## 🔑 Environment Variables

<details>
<summary><strong>Click to view full <code>.env.local</code> reference</strong></summary>

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ Yes | Neon pooled Postgres connection string |
| `DATABASE_URL_DIRECT` | ✅ Yes | Neon direct Postgres connection string (migrations) |
| `BETTER_AUTH_SECRET` | ✅ Prod | 32+ char random string (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `BETTER_AUTH_URL` | ✅ Yes | `http://localhost:3000` locally or live `https://` origin |
| `FLW_PUBLIC_KEY` | Payments | Flutterwave public key (Test mode first) |
| `FLW_SECRET_KEY` | Payments | Flutterwave secret key (server-only) |
| `FLW_SECRET_HASH` | Payments | Secret hash matching Flutterwave Dashboard → Webhooks |
| `FLW_API_VERSION` | Payments | `v3` |
| `GOOGLE_CLIENT_ID` | Optional | Enables "Continue with Google" on `/login` & `/register` |
| `GOOGLE_CLIENT_SECRET` | Optional | Paired with `GOOGLE_CLIENT_ID` |
| `RESEND_API_KEY` | Optional | Enables order confirmation & status emails |
| `NEXT_PUBLIC_BRAND_NAME` | Optional | Overrides default brand name (`Nigerian Kitchen`) |

</details>

---

## 🛠️ Scripts

```bash
npm run dev --workspace=web                 # Start local dev server
npm run build                               # Production build (Turbopack)
npm run typecheck --workspaces --if-present # Strict TypeScript check
npm run lint --workspaces --if-present      # ESLint across all packages
npm test --workspace=@workspace/db          # Vitest unit tests (21/21 passing)
npm run assets:check                        # Verify WebP manifest & byte budgets
```

---

## ✅ Team Launch Checklist (Phase 10)

What's left before going live with real customers:

- [ ] **Re-enable opening-hours enforcement** in `packages/db/src/commerce/orders.ts` (`isShopOpenNow`), currently bypassed so the team can test checkout at any hour.
- [ ] **Replace placeholder brand details** in `apps/web/lib/site-config.ts` and `NEXT_PUBLIC_BRAND_NAME` (real name, address, phone, WhatsApp, email, social handles).
- [ ] **Finalize menu prices & photos** in `/admin/menu` (all 60 dishes currently have realistic **sample test prices** and `isAvailable: true`). Decide on duplicate pairs: *Isi Ewu vs Isiewu*, *Nkwu vs Palm Wine*.
- [ ] **Configure live production keys & webhooks:**
  - Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `RESEND_API_KEY`, and **live** Flutterwave keys in your host secret store.
  - Register `https://<your-domain>/api/webhooks/flutterwave` in Flutterwave Dashboard → Webhooks.
- [ ] **QA, monitoring & backups:** Add Playwright end-to-end tests, connect error tracking (e.g. Sentry), confirm Neon automated backups, and run one real low-value production order end to end.
- [ ] **Final security review:** Run the `security-agent` skill before flipping Flutterwave to live mode.

---

<div align="center">
  <sub>Built with care for fast ordering, clean code, and authentic Nigerian food. 🇳🇬</sub>
</div>
