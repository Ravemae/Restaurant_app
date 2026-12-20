---
name: isocons-icons
description: Use Isocons (https://isocons.app) isometric SVG icons across the site and keep them consistent, themed and accessible. Use when adding or choosing icons or illustrations, building "how it works" steps, category tiles, empty states, status indicators, feature sections, or when the user mentions icons, isometric, Isocons, or SVG illustrations.
---

# Isocons Icons

Isocons is a library of 1,000+ isometric SVG icons. On the site you pick a **direction** (Left / Top / Right), a **fill**, an **edge** style and a **stroke width** (1px default), then download the SVG. Categories include UI Actions, Social, Privacy & Security, Business & Payments, Transportation, Maps. Read the license linked on https://isocons.app before shipping and record the attribution decision in `docs/HANDOFF.md`.

## Consistency rules
- Pick **one direction** for the whole site (default **Top**, it matches the top-view table in the hero) and one stroke width. Never mix.
- Fill uses cream/green/yellow tokens; edge uses `--ink` or `--green-950`. One accent-yellow fill per icon at most (60/30/10 applies inside icons too).
- Sizes follow the Fibonacci scale: 21, 34, 55, 89 px. Use 34 inline, 55 for feature cards, 89 for empty states and step illustrations.

## Pipeline
1. Download each icon with the chosen settings. Store the raw file in `packages/ui/src/icons/isocons/raw/<name>.svg`.
2. Optimize with SVGO (keep `viewBox`, remove width/height, ids prefixed to avoid collisions).
3. Replace hard-coded colors with CSS variables (`var(--icon-fill, …)`, `var(--icon-edge, …)`) using SVGR's `replaceAttrValues` or a script, so one SVG supports light, dark and hover states.
4. Generate typed React components with SVGR into `packages/ui/src/icons/isocons/` and export them from one `index.ts`. Components accept `size`, `title`, and `className`.
5. Decorative use: `aria-hidden="true"`. Meaningful use: `role="img"` with `<title>`.

## Suggested mapping (verify exact names on the site)
| Use | Isocons names |
|---|---|
| Menu / dining | Restaurant, Local dining, Fastfood, Emoji food beverage, Egg, Cookie, Water Bottle, Person Apron (kitchen) |
| Cart and orders | Shopping cart, Shopping bag, Shopping basket, Shopping cart checkout, Orders, Order approve, Quick reorder, Receipt |
| Payment | Payments, Credit card, Contactless, Naira, Naira alt, Wallet, Redeem, Loyalty |
| Fulfilment | Local taxi (delivery), Directions walk (pickup), Storefront, Meeting room (dine-in), Pin drop, Location on, Map |
| Status steps | Check Circle, Clock loader variants, Progress activity, Done all |
| Account / admin | Person, Login blank, Logout, Settings, Dataset, Analytics, Bar chart, Leaderboard, Support agent, Shield Lock |
| Misc | Star, Favorite, Search, Filter, QR Code, Home, Menu |

## Where they appear
How-it-works strip (Browse -> Add -> Pay -> Track), category tiles, order-status stepper, empty cart and empty-orders states, checkout fulfilment options, admin dashboard cards, footer contact icons.

## Motion
Isocons are layered shapes, so they animate well: on hover raise the top face 3px with a transform, or draw the edge with `stroke-dashoffset`. Follow `motion-and-animation`; keep it subtle.

## If an icon is missing
Pick the closest one; do not hand-draw isometric shapes. Note the gap in `docs/HANDOFF.md`.
