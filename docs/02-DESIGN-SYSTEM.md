# Design System

All values here become CSS variables in `packages/ui/src/styles/globals.css` and Tailwind theme tokens. Components use tokens only.

## 1. Color: 60 / 30 / 10

Sampled from the supplied swatch image. The shipped brand colors are the three base swatches; tints and a deep green are derived for accessibility.

| Role | Share | Token | Hex | Used for |
|---|---|---|---|---|
| **Primary (dominant)** | 60% | `--sun-50` | `#fffef2` | cards |
| | | `--sun-100` | `#fffbd1` | page background, large calm areas |
| | | `--sun-200` | `#fdf9b4` | alternate sections, hero wash |
| | | `--sun-300` | `#f7ee85` | rare hover fills |
| **Secondary** | 30% | `--green-500` | `#0fb210` | swatch green: icons, badges, chips |
| | | `--green-700` | `#0a6b17` | white-text surfaces: how-it-works band, secondary buttons |
| | | `--green-950` | `#0a2e14` | footer, dark mode base, table cloth in photos |
| **Accent** | 10% | `--yellow-500` | `#f9ce18` | swatch yellow: primary CTA, price highlights, active states |
| | | `--yellow-600` | `#d9ae00` | CTA pressed / hover |
| | | `--yellow-800` | `#9a6200` | script words on light-yellow backgrounds (4.65:1 AA) |
| **Neutrals** | as needed | `--ink` | `#101a10` | body text, text on green-500 and yellow |
| | | `--ink-soft` | `#4a5a4a` | secondary text |
| | | `--line` | `#ece6a6` | borders and dividers on light yellow |
| | | `--white` | `#ffffff` | text on green-700 / green-950 |
| **Micro accents / Status** | <3% | `--spice` `#e36c1c`, `--lime` `#93e31c`, `--danger` `#c0392b`, `--warn` `#b7791f` | | spice tags, new badges, errors, low stock |

Contrast (measured): green-500 vs white 2.84 (fails), vs ink 6.28 (passes). Yellow-500 vs white 1.51 (fails), vs ink 11.78 (passes). Green-700 vs white about 6.7 (passes).

Rules:
- Count it per screen. If yellow covers more than about 10% of the viewport, remove some. The accent is a signal, so one primary CTA per view carries it.
- Yellow never carries white text. Green-500 never carries white text. Yellow text on cream is forbidden (unreadable).
- Dark mode: swap 60 to `--green-950` and cream becomes the text color; keep the 30/10 roles.

## 2. Layout: Fibonacci grid

Sequence: 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144. Base unit `u = 8px`.

**Spacing tokens** (Tailwind `space-fib-*`): `1u 8, 2u 16, 3u 24, 5u 40, 8u 64, 13u 104, 21u 168, 34u 272`. Use only these for padding, gaps, margins and section rhythm. Nothing in between.

**Type scale** (golden ratio steps, rounded to the grid): 13, 21, 34, 55, 89 px for display sizes; body is 16 (rem-based), small 13. Use `clamp()` between the mobile and desktop value. Line-height 1.5 body, 1.1 display.

**Column grid:**
- Desktop 13 columns, mobile 5 columns, tablet 8 columns. Gutter `2u` (16px).
- **Golden split** is the core move: split any two-part layout 5:8 or 8:13 (about 38% : 62%), never 50:50.
- Hero: text takes columns 1-5, the table scene takes columns 6-13 and bleeds off the right and top edges.
- Section rhythm: vertical padding alternates `13u` and `21u`.
- Nested layouts divide again by Fibonacci (an 8-column area splits 3:5).

**Golden rectangles for media:** card images use 5:8 or 8:5 ratios. Dish thumbnails are 1:1 only inside the cart.

**Text placement:** headline starts on column 1 baseline, sits at about the 38% vertical point of the hero (the golden section), supporting copy and CTA follow at Fibonacci steps below it. Max line length 55 characters for display, 66 for body.

## 3. Typography
Keep `next/font`. Display: `Bricolage_Grotesque` (600–800). Body: `DM_Sans` (400, 500, 700). Script accent: `Kaushan_Script` (1–3 words per heading, minimum 34px, `--yellow-800` on light yellow, `--yellow-500` on green). Headings in `--ink` on light yellow, white on green-700.

## 4. Shape and depth
Radius tokens: 8, 13, 21 px (Fibonacci). Shadows are soft and warm (`rgba(10,46,20,.12)`), two levels only.

## 5. Component checklist
Button (primary yellow, secondary green-700, ghost), dish card, category pill, quantity stepper, cart drawer, price tag, order status chip, form field, toast, modal, table (admin). Each documented with all states: default, hover, focus, active, disabled, loading, error.
