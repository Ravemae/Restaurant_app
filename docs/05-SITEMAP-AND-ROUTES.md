# Sitemap and Routes (Next.js App Router)

## Public
| Route | Purpose |
|---|---|
| `/` | Hero table scene, how it works (Isocons), featured dishes, categories, testimonials, hours and location |
| `/menu` | Full menu with category tabs, search, dietary filters |
| `/menu/[category]` | Single category |
| `/dish/[slug]` | Dish detail, options, add to cart (also opens as an intercepted modal from `/menu`) |
| `/cart` | Full cart (the drawer is the primary UI on desktop) |
| `/checkout` | Fulfilment, details, address, promo, pay |
| `/order/[number]` | Live order status (guest access via signed token in the link) |
| `/about`, `/contact`, `/reserve` | Story, hours, map, table reservation |
| `/login`, `/signup`, `/forgot-password` | Auth |

## Customer (login required)
`/account`, `/account/orders`, `/account/orders/[number]`, `/account/addresses`, `/account/settings`

## Staff and admin (role required)
`/admin` (summary), `/admin/orders` (live board), `/admin/menu`, `/admin/menu/[id]`, `/admin/categories`, `/admin/zones`, `/admin/promos`, `/admin/hours`, `/admin/users`, `/admin/reports`

## API (route handlers)
`POST /api/checkout` (validate and price a cart, create order, init payment) · `POST /api/webhooks/flutterwave` · `GET /api/orders/[number]/stream` (SSE status) · `POST /api/admin/orders/[id]/transition` · plus server actions for menu CRUD.

## Navigation
Header: logo, Menu, About, Reserve, cart icon with count, account. Footer: hours, address, phones, socials. Sticky mobile bottom bar on `/menu`: "View cart (3) • ₦12,500".
