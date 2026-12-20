# Project Brief

## What we are building
An online Nigerian restaurant. Visitors browse the menu, add several dishes to a cart, pay, and track the order. Staff manage the menu and run the kitchen from a live board. The home page is a designed experience: Fibonacci-grid layout, an animated top-view table of food, text reveals.

## Starting point (audited from the uploaded repo)
- Turborepo + npm workspaces. `apps/web` is Next.js 16.3.3, React 19.2, Tailwind v4, shadcn/ui, `next-themes`, `lucide-react`, `qrcode`.
- Single-page marketing site for the old "The Clubhouse" brand (Life Camp, Abuja): restaurant, bar, pool, gym, events. All content lives in `apps/web/lib/site-config.ts`. No backend, no database, no auth.
- Current palette is espresso brown + gold. It is being replaced (see design system).
- `components/site/` has: hero, experience, taste-menu, scan-menu, moments, testimonials, swim, gym, events, find-us, location-map, header, footer, lightbox, marquee, cta, brand.
- Reusable: monorepo setup, shadcn config, `next/font` setup, header/footer shells, `site-config.ts` pattern (extend it for static brand info only; menu data moves to the DB).
- Remove or park: swim, gym, events, moments, scan-menu (QR menu is replaced by the real menu), unless the owner wants them kept.

## Reference assets
- `Fibonacci grid` swatch image: three brand colors sampled as `#0fb210` (green), `#f9ce18` (yellow), `#fdf9b4` (pale yellow).
- "60 Nigerian Food Recipes" collage: the dish list for the menu (see `docs/06-MENU-SEED.md`). The collage is **not** a usable asset (labels baked in, low resolution). Each dish needs its own photo.
- Icon source: https://isocons.app (1,000+ isometric SVG icons, free download, choice of direction left/top/right, fill, edge, stroke width).

## Goals
1. A visitor can order multiple dishes and pay in under 2 minutes on a phone.
2. The home page feels premium and loads fast (LCP under 2.5s on mid-range Android over 4G).
3. Staff see new orders instantly and move them through statuses.
4. The design is consistent because it is rule-based (Fibonacci + 60/30/10), not eyeballed.

## Out of scope for v1
Loyalty points, multi-branch, native mobile app, third-party delivery integrations, inventory forecasting. Design the schema so they can be added later.

## Defaults assumed (change in `docs/01-PLAN.md` > Decisions)
- Fulfilment: pickup, delivery within zones, and dine-in table orders.
- Currency: NGN only. Payments: Flutterwave (cards, bank transfer, USSD).
- Database: PostgreSQL (Neon or Supabase) with Drizzle ORM.
- Auth: Better Auth (email+password, Google, phone OTP later). Guests can check out without an account.
- Hosting: Vercel for the app, managed Postgres.
- **Brand: full rebrand.** The name, logo, address, phones and socials are all to be supplied. Until then, everything reads from `site-config.ts` / `NEXT_PUBLIC_BRAND_NAME`. Remove `public/brand/clubhouse-*` and old copy. Do not invent a brand name, tagline or contact details.
- Fulfilment: mix of pickup, delivery (by zone) and dine-in (table number), all enabled from day one.
