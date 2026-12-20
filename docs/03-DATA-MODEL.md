# Data Model (PostgreSQL, Drizzle)

Conventions: `uuid` primary keys (`gen_random_uuid()`), `created_at`/`updated_at` timestamptz on every table, money as integer kobo (`*_kobo`), soft delete via `archived_at` for menu data, snake_case in SQL, camelCase in TypeScript.

## Entity map
```mermaid
erDiagram
  USER ||--o{ ADDRESS : has
  USER ||--o{ ORDER : places
  CATEGORY ||--o{ MENU_ITEM : contains
  MENU_ITEM ||--o{ MENU_ITEM_IMAGE : has
  MENU_ITEM }o--o{ DIETARY_TAG : tagged
  MENU_ITEM ||--o{ ITEM_OPTION_GROUP : offers
  OPTION_GROUP ||--o{ OPTION : contains
  ITEM_OPTION_GROUP }o--|| OPTION_GROUP : uses
  ORDER ||--|{ ORDER_ITEM : contains
  ORDER_ITEM ||--o{ ORDER_ITEM_OPTION : chosen
  ORDER ||--o{ ORDER_EVENT : history
  ORDER ||--o{ PAYMENT : paid_by
  ORDER }o--o| DELIVERY_ZONE : delivered_to
  ORDER }o--o| PROMO_CODE : discounted_by
  ORDER ||--o| REVIEW : reviewed
```

## Tables

**Auth (owned by Better Auth; do not hand-edit):** `user`, `session`, `account`, `verification`. Extend `user` with `role` (`customer | staff | admin`, default `customer`) and `phone`.

**Catalog**
- `category` (id, slug unique, name, sort_order, icon_key, is_active)
- `menu_item` (id, category_id, slug unique, name, description, price_kobo, prep_minutes, spice_level 0-3, is_available, is_featured, sort_order, archived_at)
- `menu_item_image` (id, menu_item_id, url, alt, kind `plate|topdown|detail`, width, height, sort_order). `topdown` = transparent cutout used by the hero.
- `dietary_tag` (id, slug, label) and `menu_item_tag` (menu_item_id, tag_id). Examples: vegetarian, halal, contains-nuts, spicy.
- `option_group` (id, name, min_select, max_select), `option` (id, group_id, name, price_delta_kobo, is_available), `item_option_group` (menu_item_id, option_group_id, sort_order). Examples: "Protein" (beef, chicken, fish, ponmo), "Swallow" (eba, pounded yam, amala), "Spice".

**Commerce**
- `order` (id, number unique human-readable e.g. `CH-240615-0042`, user_id nullable, guest_name, guest_email, guest_phone, fulfilment `pickup|delivery|dine_in`, table_label nullable, address_snapshot jsonb nullable, delivery_zone_id nullable, status, subtotal_kobo, delivery_fee_kobo, discount_kobo, total_kobo, promo_code_id nullable, note, placed_at, scheduled_for nullable)
- `order_item` (id, order_id, menu_item_id, name_snapshot, unit_price_kobo, quantity, line_total_kobo, note)
- `order_item_option` (id, order_item_id, option_id, name_snapshot, price_delta_kobo)
- `order_event` (id, order_id, from_status, to_status, actor_id nullable, reason, created_at). Append-only.
- `payment` (id, order_id, provider `flutterwave`, reference unique (our `tx_ref`), provider_transaction_id, amount_kobo, currency, status `initiated|succeeded|failed|needs_review|refunded`, raw_event jsonb, idempotency_key unique, paid_at)
- `delivery_zone` (id, name, fee_kobo, min_order_kobo, eta_minutes, is_active)
- `promo_code` (id, code unique, type `percent|fixed`, value, min_order_kobo, starts_at, ends_at, max_uses, used_count)
- `address` (id, user_id, label, line1, line2, area, landmark, phone, is_default)
- `review` (id, order_id unique, user_id, rating 1-5, body)

**Operations**
- `opening_hours` (weekday 0-6, opens, closes, is_closed) and `setting` (key, value jsonb) for accepting-orders toggle, prep buffer, etc.

## Order status machine
```
pending_payment -> confirmed -> preparing -> ready -> out_for_delivery -> delivered
                                          \-> picked_up (pickup/dine_in)
pending_payment -> cancelled      confirmed|preparing -> cancelled (admin, triggers refund)
delivered|picked_up -> refunded (admin, partial or full)
```
Only the transitions above are legal. Enforce in one function (`transitionOrder`) that checks the table, writes `order_event`, and runs in a transaction. Customers can cancel only from `pending_payment`.

## Indexes and constraints
- `order(user_id, placed_at desc)`, `order(status, placed_at)`, `menu_item(category_id, sort_order)`, unique `payment.reference`.
- CHECK `price_kobo >= 0`, `quantity between 1 and 50`, `total_kobo = subtotal_kobo + delivery_fee_kobo - discount_kobo`.
- Foreign keys `on delete restrict` for orders; `cascade` only for images and option links.

## Seeds
`packages/db/seed/` holds idempotent seeds (upsert by slug): categories, 60 dishes (see `06-MENU-SEED.md`), option groups, delivery zones, one admin user from env vars.
