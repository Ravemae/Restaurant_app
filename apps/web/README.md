# The Clubhouse — web

Marketing site for The Clubhouse, Life Camp, Abuja. Next.js App Router, Tailwind v4,
statically prerendered.

```bash
npm run dev      # from the repo root, or `npx next dev` from here
npm run build
```

## Where the content lives

Every piece of copy, price, phone number, opening hour and image path on the home
page comes from **`lib/site-config.ts`**. Edit that file to re-content the site —
no component needs to change.

| What | Export |
| --- | --- |
| Name, address, phones, WhatsApp, socials, opening hours | `site` |
| Header / footer navigation | `navLinks` |
| The five "A Complete Experience" cards | `experiences` |
| Menu carousel items and prices | `menuHighlights` |
| URL the QR code points at | `menuUrl` |
| Guest photo wall | `moments` |
| Reviews | `testimonials` |
| Gym bullet list, event types | `gymFeatures`, `eventTypes` |

WhatsApp CTAs are generated from `site.whatsapp` (international format, digits
only) with a pre-filled message per button.

## Adding real photos

Drop files into `public/images/` and point the matching entry in
`lib/site-config.ts` at them.

Menu items with `image: null` render a cream "Photo coming soon" tile. Replacing
one is a single-line change:

```ts
{ name: "Grilled Salmon", price: 45000, category: "Kitchen",
  image: "/images/menu-salmon.jpg" },
```

Still awaiting photography: **The Clubhouse Burger, Grilled Salmon, Mixed Grill,
Pepperoni Pizza**.

Sizing guidance for new assets:

| Slot | Aspect | Suggested width |
| --- | --- | --- |
| Hero / event banner (`hero-poolside`, `events-wide`) | ~16:9 | 1600–1920px |
| Experience cards (`exp-*`) | tall, ~1:2 | 560px |
| Menu thumbnails (`menu-*`) | square | 480px |
| Photo wall (`moment-*`) | 4:3 | 700px |

The experience cards are narrow and tall, so a landscape photo will be cropped to
its centre column — crop to portrait first, or set `focus` on the card to shift
the framing.

## Theming

Brand colours and fonts are defined once in
`packages/ui/src/styles/globals.css`, under the `The Clubhouse — brand layer`
comment. The `--ch-*` custom properties are the raw ramp; the shadcn semantic
tokens (`--background`, `--primary`, …) point at them, and Tailwind utilities
like `bg-espresso`, `text-gold` and `font-script` are generated from the same
values.

## Notes

- The QR code is generated at build time with `qrcode`, so it is a real scannable
  code pointing at `menuUrl` — not an image.
- The map is a keyless Google Maps embed; no API key or billing account needed.
  A branded panel and an "Open in Maps" link sit behind it as a fallback.
- The page is fully static (`○ /` in the build output).
