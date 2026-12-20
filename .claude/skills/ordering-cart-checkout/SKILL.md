---
name: ordering-cart-checkout
description: Build the customer ordering flow: menu browsing and filters, dish detail with options, multi-dish cart, fulfilment choice (pickup, delivery, dine-in), delivery zones and fees, promo codes, server-side pricing, order creation, and the order status lifecycle. Use for any work on the menu pages, cart, checkout, order pages or order totals, or when the user says "cart", "checkout", "order", "add to cart", "delivery fee", or "promo".
---

# Ordering, Cart and Checkout

## Principles
- The client sends **IDs and quantities only**. The server loads prices from the database and computes everything (`priceCart(cart) -> { lines, subtotal, deliveryFee, discount, total, etaMinutes }`). One pure function, heavily tested, used by both the preview endpoint and order creation.
- The cart can go stale (item unavailable, price changed, shop closed). Re-price on every change and at checkout; tell the user plainly what changed.

## Cart (client)
- Zustand store persisted to `localStorage` in a try/catch (store: item id, option ids, quantity, note, line id). Never store prices as truth; display prices come from the server's priced response.
- Cart UI: drawer on desktop and mobile, full `/cart` page as fallback. Quantity stepper (1-50), remove, edit options, per-item note, subtotal. Sticky mobile bar "View cart (3) • ₦12,500".
- Animations per `motion-and-animation`: fly-to-cart, count tick, drawer slide, layout animation on removal.

## Dish detail and options
- Required option groups (e.g. choose a swallow) block "Add" until `min_select` is met; enforce `max_select`. Price deltas shown on each option. Live line total updates on the button: "Add to cart • ₦4,300".
- Unavailable items are visible but disabled with a clear label; never silently hidden.

## Checkout steps (single page, three sections)
1. **Fulfilment:** Pickup, Delivery, or Dine-in (table number). Delivery asks for address and picks a **zone** to get fee, minimum order and ETA. Outside any zone: explain and offer pickup.
2. **Details:** name, phone (Nigerian format, normalize to +234), email. Prefill for logged-in users; offer saved addresses.
3. **Review and pay:** items, promo code field, totals, ETA, notes, age confirmation if any 18+ item, terms. Button: "Pay ₦X".
Guard rails: shop closed or "not accepting orders" setting blocks checkout with the next opening time; scheduled orders are v2.

## Order creation (server)
Inside one transaction: re-price, validate availability and hours, create `order` (`pending_payment`) with snapshots, create `order_event`, return the order number. Then initialize payment (see `payments-flutterwave`). Unpaid orders expire after 30 minutes via a scheduled job and move to `cancelled`.

## Order lifecycle
Follow the state machine in `docs/03-DATA-MODEL.md`, enforced by one `transitionOrder(orderId, to, actor, reason?)` function. Every transition writes `order_event` and triggers notifications.

## Order page `/order/[number]`
Status stepper (Received -> Preparing -> Ready -> On the way/Ready for pickup -> Done) with Isocons, ETA, items, totals, contact button. Live updates by SSE with a polling fallback. Accessible: announce status changes in an `aria-live="polite"` region.

## Tests (must exist)
Pricing with options, promos (percent/fixed, minimum, expiry, max uses), zone fee and minimum order, unavailable item rejection, price change between cart and checkout, double submit creates one order, illegal status transitions, closed-shop rejection.
