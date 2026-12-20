---
name: menu-content
description: Write and structure menu content for the Nigerian dishes: names, descriptions, categories, options, dietary and spice tags, allergens, seed data, SEO copy and image alt text. Use when creating or editing dish text, categories, the 60-dish seed, option groups, microcopy for the menu, or product photography requirements.
---

# Menu Content

Source list: `docs/06-MENU-SEED.md`. Authentic names and spellings matter; use Nigerian English, plain and warm.

## Dish copy
- **Name:** as locals say it (Jollof Rice, Pounded Yam, Egusi Soup). Keep diacritics out unless the dish needs them.
- **Description:** 12-20 words. Pattern: what it is + one sensory detail + how it is served. Example: "Smoky party-style jollof, long-grain rice slow-cooked in pepper-tomato sauce, served with fried plantain." Avoid "delicious", "mouth-watering", "authentic", "amazing".
- **Short line** (cards): up to 8 words.
- **Alt text:** describe the plate, not the marketing ("Top view of jollof rice with fried plantain and chicken"). Hero decorative cutouts use empty alt (see `hero-table-scene`).

## Structure
- One category per dish; tags handle everything else: `vegetarian`, `vegan`, `halal`, `spicy`, `contains-nuts`, `contains-gluten`, `contains-dairy`, `contains-egg`, `18+`.
- `spice_level` 0-3 shown with a consistent pepper icon scale.
- Option groups for the choices customers always make: Swallow (eba, pounded yam, amala, semovita, fufu), Protein (beef, chicken, goat, fish, ponmo, assorted), Portion (regular, large), Extras (plantain, moi moi, egg), Spice.
- Allergen info is only shown if the owner confirms it. Never guess allergens. Default text: "Ask us about allergens."

## Prices
Never invent real prices. Seed placeholders as clearly marked and unavailable until the owner confirms. Store kobo; display with the `en-NG` formatter.

## Photography
Two images per dish: `plate` (3:2 or 5:8 hero card) and `topdown` transparent cutout for the hero (spec in `docs/04-HERO-SPEC.md`). Consistent light and angle, natural colors, no baked-in labels.

## Microcopy
Buttons: "Add to cart", "View cart", "Pay ₦12,500", "Track my order". Errors say what happened and what to do: "That dish just sold out. Pick another or remove it to continue." Status text: "We've got your order", "Cooking now", "Ready for pickup", "On its way".

## Checklist
- [ ] 60 unique dishes, none without category, description, alt text.
- [ ] Duplicate pairs flagged to the owner (Isi Ewu/Isiewu, Nkwu/Palm Wine).
- [ ] 18+ item tagged and gated at checkout.
