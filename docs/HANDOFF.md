
## 2026-12-14 — Phase 0: Audit and strip
Done: Installed `agent-kit.zip` into repo root (`AGENTS.md`, `CLAUDE.md`, `.env.example`, `docs/`, `.claude/skills/`). Removed `gym`, `swim`, `events`, `scan-menu`, `moments`, and `lightbox` components plus all Clubhouse logos/signage/menu PDF and removed-section images. Replaced all Clubhouse branding and contact details with placeholders in `apps/web/lib/site-config.ts` (reading `NEXT_PUBLIC_BRAND_NAME`). Updated `Logo` in `apps/web/components/site/brand.tsx` to render a typographic wordmark from `site.name`, updated `apps/web/app/page.tsx`, `apps/web/app/layout.tsx`, and remaining site components, and cleaned up `package.json` and `apps/web/README.md`.
Verified by: `npm run build` (via `BypassSandbox` for Google Fonts), `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present`, and searching `apps/` and `packages/` for `clubhouse` and `pnpm` (0 matches).
Not done / known issues: Root `turbo` in the sandbox cannot read `AppData\Roaming\turborepo\auth.json`; workspace scripts run directly via `--workspaces --if-present`.
Next step: Begin Phase 1 (Foundation): create `packages/db`, Zod env validation, Fibonacci + 60/30/10 design tokens in `globals.css`, and base UI kit.
Decisions made: Used `"Nigerian Kitchen"` as the default fallback in `site-config.ts` when `NEXT_PUBLIC_BRAND_NAME` is unset; kept `palm-mural*.jpg`, `hero-poolside.jpg`, `exp-dine.jpg`, `exp-drink.jpg`, and dish photos temporarily until Phase 1–3 replace them.

## 2026-12-14 — Phase 1: Foundation
Done: Created `@workspace/db` (`packages/db`) with Drizzle ORM (`0.45.1`), `postgres` (`3.4.5`), `drizzle-kit` (`0.31.10`), Zod env validation (`packages/db/src/env.ts` and `apps/web/lib/env.ts`), lazy singleton client (`packages/db/src/index.ts`), initial `setting` table schema, and generated migration `packages/db/src/migrations/0000_flaky_bug.sql`. Replaced design tokens in `packages/ui/src/styles/globals.css` with the 60/30/10 palette (light + dark), Fibonacci spacing (`1u`–`34u`), type scale (`13`–`89`), radii (`8`/`13`/`21`px), warm shadows, and 5/8/13-column `.fib-grid`. Built base UI kit (`button.tsx`, `input.tsx`, `dialog.tsx`, `toast.tsx`) and created `/tokens` demo page + `?grid=1` overlay.
Verified by: `npm run db:generate --workspace=@workspace/db`, `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present` (0 errors, 0 warnings), and `npm run build` (preredendering `/`, `/_not-found`, `/tokens`).
Not done / known issues: `db:migrate` was not run because no local Postgres/Docker or `.env.local` `DATABASE_URL` is configured yet; `/tokens` was verified via Next.js build rather than a live browser screenshot.
Next step: Supply `DATABASE_URL` and `DATABASE_URL_DIRECT` in `.env.local` and run `npm run db:migrate --workspace=@workspace/db`, then begin Phase 2 (Data and menu).
Decisions made: Added `drizzle-orm@0.45.1` to root `devDependencies` so hoisted `drizzle-kit` resolves it in npm workspaces; used `postgres` (pure JS) over `pg` for serverless pooler compatibility.

## 2026-12-14 — Phase 1: Database migration verified
Done: Updated `packages/db/drizzle.config.ts` to auto-load `../../.env.local`. User configured Neon connection strings in `.env.local` and ran `npm run db:migrate --workspace=@workspace/db` cleanly. Marked Phase 1 `done` in `docs/01-PLAN.md`.
Verified by: `npm run db:migrate --workspace=@workspace/db` (succeeded on Neon), `npm run typecheck --workspace=@workspace/db`, `npm run lint --workspace=@workspace/db`.
Next step: Begin Phase 2 (Data and menu): full schema from `docs/03-DATA-MODEL.md`, seed of 60 dishes from `docs/06-MENU-SEED.md`, and `/menu` + `/dish/[slug]` pages.

## 2026-12-14 — Phase 2: Data and menu
Done: Implemented full 23-table Drizzle schema (`auth`, `catalog`, `commerce`, `operations`, `relations`) in `packages/db/src/schema/`, generated and applied `0001_known_enchantress.sql` to Neon, created idempotent 60-dish seed (`packages/db/src/seed/`) and seeded Neon, added typed single-query menu readers (`packages/db/src/queries/menu.ts`), and built `/menu`, `/menu/[category]`, and `/dish/[slug]` pages with category tabs, search, dietary filters, spice meter, option-group selection, and unavailable-item handling.
Verified by: `npm run db:migrate --workspace=@workspace/db`, `npm run db:seed --workspace=@workspace/db` (60 dishes), live query check against Neon, `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present` (0 errors, 0 warnings), and `npm run build`.
Not done / known issues: Duplicate seed pairs flagged in `docs/06-MENU-SEED.md` (**Isi Ewu vs Isiewu**, **Nkwu vs Palm Wine**) and all 60 dish prices (`priceKobo: 0`, `isAvailable: false`) await owner confirmation.
Next step: Begin Phase 3 (Home page and hero) — Fibonacci-grid home page, hero table scene, text reveals, and Isocons sections.
Decisions made: Used `moduleResolution: "bundler"` in `packages/db/tsconfig.json` and a client-safe `apps/web/lib/format.ts` helper so Next.js Turbopack bundles `@workspace/db` server queries cleanly without leaking DB code to client components.

## 2026-12-15 — Phase 3: Home page and hero
Done: Installed `gsap@3.14.2` and `@gsap/react@2.1.2`. Created `apps/web/lib/motion.ts` (Fibonacci durations/easings) and `apps/web/lib/hero-layout.ts` (13 desktop + 7 mobile plates on a golden spiral). Built static-first Hero Table Scene (`apps/web/components/home/hero/` with `hero.tsx`, `hero-scene.client.tsx`, `hero.css`) using GSAP `SplitText`, `ScrollTrigger` parallax, `gsap.matchMedia()` reduced-motion branch, `IntersectionObserver` + `visibilitychange` idle pause, and `sessionStorage` intro-once guard. Added Top-direction Isocons (`packages/ui/src/icons/isocons/index.tsx`), `HowItWorks`, `CategoryGrid`, and `FeaturedDishes` wired to live Neon queries in `apps/web/app/page.tsx`.
Verified by: `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present` (0 errors, 0 warnings), and `npm run build` (`/` dynamic route + `/menu`, `/menu/[category]`, `/dish/[slug]`, `/tokens`).
Not done / known issues:
- Lighthouse mobile LCP (< 2.5s) / CLS (< 0.05) and live `?grid=1` + reduced-motion browser walkthrough not yet run.
- Top-down transparent WebP dish cutouts (`public/dishes/topdown/<slug>.webp`) and official `isocons.app` SVGR downloads are still placeholders until photography/assets are supplied.
Next step: Run a live browser/Lighthouse check on `/` (with `?grid=1` and `prefers-reduced-motion: reduce`), or proceed to **Phase 4: Cart and checkout**.
Decisions made: Used placeholder plate discs (and existing `/images/*` photos where available) in `hero-layout.ts` so the hero spiral layout and interactions work immediately without blocking on 13 cutouts.

## 2026-12-15 — Image generation & WebP processing pipeline
Done: Created `docs/image-selection.md`, `scripts/process-assets.mjs` (flood-fill `#FF00FF` magenta removal + defringe + WebP budget encoding), `scripts/check-assets.mjs` (`npm run assets:check`), and `public/assets-manifest.json`. Generated and processed 18 transparent WebP assets:
- All 6 hero platters (desktop 2400x1500 + mobile 1500x1200): `01-the-spread`, `02-rice-and-grains`, `03-swallows-and-soups`, `04-grills-and-suya`, `05-small-chops`, `06-drinks-and-sweets`.
- 1 top pick (`top-pick-jollof-chicken.webp`).
- 4 dish cutouts (`jollof-rice.webp`, `amala-ogbono.webp`, `moi-moi.webp`, `fried-plantain.webp`).
- 1 floating ingredient (`scotch-bonnet.webp`).
Verified by: `npm run assets:check` (18 assets verified, all with alpha and under byte budgets) and visual inspection of `01-the-spread.webp`, `top-pick-jollof-chicken.webp`, and `scotch-bonnet.webp`.
Not done / blocked by quota: Remaining 18 dish cutouts (`fried-rice`, `plantain-rice`, `ofada-ayamase`, `pounded-yam-egusi`, `eba-okro`, `efo-riro`, `suya`, `nkwobi`, `isi-ewu`, `yam-porridge`, `akara`, `puff-puff`, `meat-pie`, `samosa`, `zobo`, `chapman`, `banana-cake`, `fruit-salad`) and 9 floating ingredients hit `429 RESOURCE_EXHAUSTED` (quota resets in ~4h57m).
Next step: Either generate the remaining 27 cutouts after quota reset, or start rebuilding the public frontend (`docs/01-FRONTEND-REBUILD-PROMPT.md`) using the 6 hero platters, top pick, and existing cutouts.

## 2026-12-15 — Public frontend rebuild (01-FRONTEND-REBUILD-PROMPT.md)
Done: Updated `packages/ui/src/styles/globals.css` and `apps/web/app/layout.tsx` to the corrected 60/30/10 light-yellow palette (`--sun-50`/`100`/`200`/`300`, `--yellow-800` script accent, `--spice`, `--lime`) and `Bricolage_Grotesque` + `DM_Sans` + `Kaushan_Script`. Added `/dev/tokens` contrast showcase, `apps/web/lib/assets.ts` manifest loader, `CartProvider` + `CartDrawer`, sticky light-yellow `SiteHeader`, `--green-950` `SiteFooter`, and all 10 home sections (`HeroCarousel`, `MarqueeStrip`, `DishKinds`, `TopPickSection`, `HowItWorks`, `MenuPreview`, `SocialProof`, `VisitReserve`). Updated `docs/02-DESIGN-SYSTEM.md` and `docs/04-HERO-SPEC.md`.
Verified by: `npm run assets:check`, `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present`, `npm run build`, and contrast-ratio check script.
Not done / needs owner: Brand name/contact details/real prices/testimonials still use `site-config.ts` placeholders; 18 dish cutouts and 9 floating ingredients await image-gen quota reset; live browser screenshots & Lighthouse mobile audit not yet run.

## 2026-12-15 — Phase 3 verification & individual DB dish images
Done: Generated 12 more top-down dish cutouts (`plantain-rice`, `ofada-ayamase`, `pounded-yam-egusi`, `suya`, `nkwobi`, `akara`, `puff-puff`, `meat-pie`, `samosa`, `zobo`, `chapman`, `banana-cake`), processed into `apps/web/public/dishes/topdown/` (33 verified assets total in `public/assets-manifest.json`), updated `DishKinds` and `packages/db/src/seed/dish-images.ts`, and re-seeded Neon so all 60 `menu_item_image` rows point to dedicated dish/category images instead of generic `/images/food.png`.
Verified by: `npm run assets:check` (33 assets verified), `npm run db:seed --workspace=@workspace/db`, `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present` (0 errors, 0 warnings), `npm run build`, and live HTTP 200 checks on `/`, `/?grid=1`, `/menu`, `/menu/soups`, `/dish/jollof-rice`, and `/hero/01-the-spread.webp`.
Not run: Chrome DevTools browser walkthrough / Lighthouse mobile run (`DevToolsActivePort` not available because Chrome remote debugging is not enabled locally).
Next step: Begin **Phase 4: Cart and checkout** (option-aware cart store/drawer, `/cart`, `/checkout`, fulfilment & delivery zone fees, promo codes, server-side pricing).

## 2026-12-15 — Phase 4: Cart and checkout
Done:
- Added pure server-side pricing (`calculateCartPricing`, `priceCartFromDb` in `packages/db/src/commerce/pricing.ts` and `orders.ts`) computing kobo integer subtotals, option deltas, min/max option validation, unavailable item checks, delivery zone fee/minimum order, promo code discounts (percent/fixed, expiry, maxUses), 18+ age flag, and prep+delivery ETA.
- Added order status machine (`canTransitionOrder`, `transitionOrder` in `packages/db/src/commerce/order-machine.ts`) and transactional order creation (`createOrderFromCheckout` + `getOrderByNumber` in `packages/db/src/commerce/orders.ts`) snapshotting `order_item` and `order_item_option`, writing `order_event`, and incrementing promo `usedCount`.
- Added Zod-validated API routes `POST /api/cart/price` (`apps/web/app/api/cart/price/route.ts`) and `POST /api/checkout` (`apps/web/app/api/checkout/route.ts`, normalizing Nigerian phones to `+234`).
- Upgraded `CartProvider` (`restaurant_cart_v2` with `optionIds`, `optionLabels`, `note`, `useSyncExternalStore`), `CartDrawer`, and `DishDetailClient`, and built `/cart` (`apps/web/app/cart/page.tsx`), 3-section `/checkout` (`apps/web/components/checkout/checkout-client.tsx` + `apps/web/app/checkout/page.tsx`), and `/order/[number]` (`apps/web/app/order/[number]/page.tsx`).
Verified by: `npm test --workspace=@workspace/db` (6/6 Vitest unit tests passing), `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present` (0 errors, 0 warnings), and `npm run build` (`/` + `/cart`, `/checkout`, `/order/[number]`, `/api/cart/price`, `/api/checkout`).
Not done / known issues: End-to-end checkout UI flow in a live browser requires at least one dish with `isAvailable: true` and `priceKobo > 0` (currently all 60 seeded dishes are `isAvailable: false` / `priceKobo: 0` pending owner pricing), and payment gateway handoff will be wired in Phase 6 (`Flutterwave`).
Next step: Begin **Phase 5: Auth and accounts** (Auth.js or equivalent email/magic-link + password auth, `/account`, saved addresses, order history, role-based middleware).

## 2026-12-15 — Phase 5: Auth and accounts
Done:
- Installed `better-auth@1.6.35` (with `drizzle-orm@0.45.2` patch bump for peer resolution) and configured Drizzle adapter + `emailAndPassword`, optional Google OAuth (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`), `nextCookies`, and automatic guest-order-by-email linking (`linkGuestOrdersToUser` on user creation) in `apps/web/lib/auth.ts` and `apps/web/app/api/auth/[...all]/route.ts`.
- Added `@workspace/db` account helpers (`packages/db/src/auth/accounts.ts`) for profile updates, transactional saved addresses, customer order history, `canUserAccessOrder`, and HMAC-SHA256 guest order tokens (`packages/db/src/auth/order-token.ts`).
- Added Next.js 16 `apps/web/proxy.ts` guarding `/account/:path*` and `/admin/:path*`, plus server guards (`requireUser`, `requireRole`, `sanitizeNextPath`) in `apps/web/lib/auth-guards.ts`.
- Built `/login`, `/register`, `/account` (`AccountDashboard` + `/api/account/profile` & `/api/account/addresses`), `/admin` role-verified shell, and wired `SiteHeader`, `/checkout` pre-fill, `POST /api/checkout` signed guest URLs, and `/order/[number]` ownership + guest CTA.
Verified by: `npm test --workspace=@workspace/db` (12/12 tests across 2 files), `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present`, and `npm run build` (`ƒ Proxy (Middleware)` + all auth/account routes).
Not done / known issues: Password reset email delivery and email verification sending await `RESEND_API_KEY` (Phase 7 notifications).
Next step: Begin **Phase 6: Payments** (Flutterwave payment creation, signed webhook + API verification, idempotent order confirmation, failure/retry, admin refunds).

## 2026-12-15 — Phase 6: Payments (Flutterwave)
Done:
- Added `packages/db/src/commerce/payments.ts` with `koboToNaira`/`nairaToKobo`, constant-time `verifyFlutterwaveWebhookSignature` (v3 `verif-hash` + v4 `flutterwave-signature`), `createPaymentAttempt`, `evaluateVerifiedCharge`, transactional & idempotent `applyVerifiedPayment`, and `recordAdminRefund`.
- Added server-only Flutterwave v3 REST client (`apps/web/lib/flutterwave.ts`) for payment link creation (`card,banktransfer,ussd`), transaction verification, verify-by-reference, and refunds.
- Built `POST /api/payments/initiate` (fresh `tx_ref` per attempt/retry), `POST /api/webhooks/flutterwave` (raw-body signature check + server verify API before confirming order), `GET /api/orders/[number]/status`, `POST /api/admin/orders/[id]/reconcile`, and `POST /api/admin/orders/[id]/refund`.
- Added `OrderPaymentStatus` (`apps/web/components/order/order-payment-status.tsx`) on `/order/[number]` with `"Confirming payment…"` polling after redirect and `"Pay with Flutterwave"` / `"Try payment again"` retry button.
Verified by: `npm test --workspace=@workspace/db` (3 files, 21/21 tests passing), `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present` (0 errors, 0 warnings), and `npm run build`.
Not done / needs env: Live sandbox webhook test requires `FLW_PUBLIC_KEY`, `FLW_SECRET_KEY`, and `FLW_SECRET_HASH` in `.env.local` (plus a tunnel for external Flutterwave webhook delivery).
Next step: Begin **Phase 7: Order tracking and notifications** (live status updates within 5s, Resend confirmation email, optional WhatsApp link/message).

## 2026-12-15 — Phase 7: Order tracking and notifications + PromoBannerStrip mobile fix
Done:
- Restarted the Next.js dev server cleanly on `http://localhost:3000` (clearing stale `.next/dev` cache) and updated `apps/web/components/menu/promo-banner-strip.tsx` to use a 2-column horizontal layout on mobile & desktop with larger dish cutouts so there are no empty bottom corners.
- Added SSE live order status stream (`GET /api/orders/[number]/stream`, 3s push interval, session/token gated) and `OrderLiveTracker` (`apps/web/components/order/order-live-tracker.tsx`) with live progress steps and event timeline.
- Added Resend email helpers (`apps/web/lib/notifications.ts`) for order confirmation and status updates (wired after commit in Flutterwave webhook & admin reconcile) plus `buildWhatsAppOrderUrl` for 1-tap WhatsApp support on `/order/[number]`.
Verified by: `npm test --workspace=@workspace/db` (21/21 tests), `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present`, and `npm run build`.
Next step: Begin **Phase 8: Admin and kitchen** (live order board, status transitions, menu CRUD, availability toggle, opening hours, delivery zones, promo codes, sales summary).

## 2026-12-15 — Phase 8: Admin and kitchen
Done:
- Added `@workspace/db` admin queries & mutations (`packages/db/src/admin/operations.ts`) for dashboard KPIs, 7-day sales & orders series, top dishes, fulfilment mix, kitchen orders, inline menu pricing/availability/create, delivery zones, promo codes, opening hours, store operational settings, and user role management.
- Fixed `isShopOpenNow` in `packages/db/src/commerce/orders.ts` to honor `"false"` as well as `false` for `accepting_orders`.
- Built staff/admin API routes: `POST /api/admin/orders/[id]/transition`, `GET /api/admin/orders/stream` (SSE 4s), `PATCH /api/admin/settings`, and admin-only `GET/POST/PATCH` `/api/admin/menu`, `/api/admin/zones`, `/api/admin/promos`, `/api/admin/hours`, `/api/admin/users`.
- Built `clearAdmin`-inspired `AdminShell` (`apps/web/components/admin/admin-shell.tsx` in `--green-950` / `--yellow-500` / `--sun-50`), `/admin` (`AnalyticsOverview` + CSV export), `/admin/orders` (`KitchenBoard` with SSE, age badges, sound chime, print view, reconcile), `/admin/menu` (`MenuManager` with inline ₦ price editor & optimistic `isAvailable` switch), and `/admin/operations` (`OperationsManager`).
Verified by: `npm test --workspace=@workspace/db` (21/21 tests), `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present`, and `npm run build` (`18/18` static/dynamic routes compiled).
Next step: Begin **Phase 9: Polish** (`quality-gate` a11y, performance, SEO metadata, error/empty states, motion pass).

## 2026-12-20 — Phase 9: Polish + Security Hardening + Sample Prices
Done:
- Added `security-agent` skill (`.claude/skills/security-agent/SKILL.md` + `.agents/skills/security-agent/SKILL.md` + `AGENTS.md`), escaped HTML in Resend emails, added HTTP security headers in `next.config.ts`, added sliding-window rate limiting (`apps/web/lib/rate-limit.ts`) on `/api/auth/[...all]`, `/api/checkout`, and `/api/payments/initiate`, and upgraded `better-auth@1.7.31`, `next@16.5.3`, `zod@4.6.7`, and `vitest@3.2.7` (clearing both runtime production direct criticals).
- Enabled all 60 seeded dishes in Neon with realistic Nigerian sample test prices (integer kobo).
- Added `not-found.tsx`, `error.tsx`, `global-error.tsx`, `loading.tsx`, `menu/loading.tsx`, `robots.ts`, `sitemap.ts`, and safe `JsonLd` component (`Restaurant` schema on `/`, `MenuItem` schema on `/dish/[slug]`).
- Added smooth page transitions (`apps/web/app/template.tsx`), `ScrollMotionObserver` (`apps/web/components/motion/scroll-motion-observer.tsx`) for card/section/heading entry & exit reveals (transform + opacity only, `prefers-reduced-motion` compliant), card hover lift, keyboard skip-to-content link, and cleared the Turbopack tracing warning in `packages/db/src/env.ts`.
Verified by: `npm test --workspace=@workspace/db` (3 files, 21/21 tests), `npm run lint --workspaces --if-present` (0 errors, 0 warnings), and `npm run build` (`1 successful, 1 total`, `/robots.txt` + `/sitemap.xml` built).
Next step: Begin **Phase 10: Launch** (real brand details, production env vars, live Flutterwave test order, backups/monitoring, deployment runbook).
