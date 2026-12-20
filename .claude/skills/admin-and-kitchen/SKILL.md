---
name: admin-and-kitchen
description: Build the staff and admin side: live kitchen order board, order actions, menu and category management, availability toggles, opening hours, delivery zones, promo codes, user roles, reports. Use for any /admin route, dashboard, back-office table, kitchen display, staff workflow, sales report, or when the user says "admin", "dashboard", "kitchen", "manage menu", "staff", or "reports".
---

# Admin and Kitchen

Admin screens are tools used all day under pressure. Prioritize speed and clarity over decoration, but still follow `design-system` tokens and `quality-gate`.

## Access
All routes under `/admin` require `staff` or `admin` (`auth-and-accounts`). Menu, zones, promos, users and reports are admin-only; the order board is staff and admin.

## Live order board `/admin/orders`
- Columns: New (confirmed) · Preparing · Ready · Out for delivery / Awaiting pickup. Card shows order number, time since placed (turns yellow at 10 min, danger at 20), fulfilment type, items with options and notes in large type, total, customer phone.
- One-tap actions that call `transitionOrder`: Accept -> Start preparing -> Mark ready -> Dispatch or Handed over. Cancel and refund need a reason.
- New orders arrive via SSE (fallback polling every 5s) with a sound toggle and a visible highlight. Works on a tablet in landscape and a phone.
- Print a ticket (CSS print stylesheet, 80mm width) from any card.
- Header toggle "Accepting orders" and "Busy mode" (adds minutes to ETAs). Both write `setting`.

## Menu management
Create/edit dishes (name, slug, description, price, category, options, tags, images, prep time, spice), reorder with drag and drop (keyboard accessible), toggle **availability** inline (instant, optimistic with rollback), archive instead of delete. Image upload to object storage with size and type limits and automatic WebP conversion. Validate with Zod; every change writes an audit row.

## Other screens
Categories, delivery zones (fee, minimum, ETA), promo codes (type, value, limits, dates), opening hours with holiday overrides, users and roles, reports (sales by day, top dishes, average order value, fulfilment mix, payment success rate) with a date range and CSV export.

## Rules
- Tables: server-side pagination, filters in the URL, sticky header, empty and error states.
- Destructive actions confirm with an in-page dialog that names the thing being changed.
- Never expose customer PII beyond what staff need; mask email for staff role.
- Audit log table is append-only and visible to admins.

## Tests
Role access, transition buttons only offering legal next states, availability toggle reflecting on the public menu within seconds, promo validation, CSV totals match the database.
