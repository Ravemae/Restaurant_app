---
name: design-system
description: Apply the project's design rules, Fibonacci grid layout, 60/30/10 color rule (cream/green/yellow plus neutrals), spacing, type and component states. Use whenever building or changing any page, section, component, layout, color, spacing or typography, creating tokens, reviewing visual consistency, or when the user says "design", "style", "make it look", "layout", "colors", "theme", or "dark mode".
---

# Design System

Source of truth: `docs/02-DESIGN-SYSTEM.md`. Read it before you design. This skill is the working procedure.

## Before you build a section
1. Decide the **grid split**: 5:8 or 8:13 on a 13-column desktop grid (5 columns on mobile, 8 on tablet). Never 50:50.
2. Decide the **60/30/10 allocation** for the section: what is cream (60), what is green (30), where the single yellow accent goes (10).
3. Pick spacing only from `1u 8, 2u 16, 3u 24, 5u 40, 8u 64, 13u 104, 21u 168, 34u 272`.
4. Pick type only from the scale (13, 21, 34, 55, 89 for display; 16 body).
5. Sketch text placement: headline on column 1, vertical start at about 38% of the section's height, supporting text and CTA at the next Fibonacci steps.

## Implementation
- Tokens live in `packages/ui/src/styles/globals.css` under `:root` and `.dark`, mapped to Tailwind with `@theme inline`. Add a token before using a new value; never inline a hex or odd pixel.
- Build layouts with CSS grid: `grid-cols-5 md:grid-cols-8 lg:grid-cols-13`. Add the `?grid=1` debug overlay once (13 translucent columns) and use it to check alignment.
- Components: shadcn primitives from `packages/ui`, restyled by tokens. Every component documents states: default, hover, focus-visible, active, disabled, loading, error.
- Icons and illustrations: see `isocons-icons`. Functional micro-icons (chevrons, close) may use `lucide-react`.

## Color rules
- Yellow is the only CTA color: one primary CTA per view.
- Text on green-500 is `--ink`. White text only on green-700 or green-950.
- Yellow never carries white text and never appears as text on cream.
- If a screen has more than about 10% yellow, remove some.

## Review checklist (run before saying "done")
- [ ] Two-part layouts use 5:8 / 8:13, not halves.
- [ ] Only scale spacing and type values.
- [ ] 60/30/10 roughly holds in a screenshot at 1280px and at 390px.
- [ ] Contrast at least 4.5:1 for text, 3:1 for large text and UI borders.
- [ ] Focus ring visible on every control; hit area at least 44x44.
- [ ] Looks right in dark mode and at 200% zoom.
- [ ] Empty, loading and error states designed, not left blank.

## Anti-patterns
Rainbow gradients, more than one accent color, pure black text, centered everything, full-width paragraphs, card-in-card-in-card, unequal random padding, decorative animation with no meaning.
