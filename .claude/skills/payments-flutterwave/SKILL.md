---
name: payments-flutterwave
description: Take payments with Flutterwave in Naira: create a payment, confirm it by verifying with Flutterwave's API after a webhook, handle failure, retries, abandoned payments and refunds, idempotently. Use for anything involving paying, money movement, payment status, webhooks, refunds, reconciliation, or when the user says "Flutterwave", "payment", "pay", "card", "bank transfer", "USSD", "webhook", or "refund".
---

# Payments (Flutterwave)

Work in **test mode** until Phase 10. Before coding, read the current Flutterwave docs (https://developer.flutterwave.com) and **decide which API version the account uses**, because webhook security differs:

| | v3 | v4 |
|---|---|---|
| Webhook header | `verif-hash` = the secret hash itself (not a signature) | `flutterwave-signature` (HMAC of the body) |
| Secret hash | optional in dashboard, but we always set it | mandatory |
Flutterwave's own v4 docs have shown conflicting examples, so test with a real sandbox webhook and log which header arrives (without logging its value). Record the chosen version in `docs/01-PLAN.md` > Decisions.

## The one rule
**A webhook is a hint, not proof.** v3 hashes carry no timestamp and no event id, so anyone who learns the hash can send a fake event. An order becomes `confirmed` only after our server calls Flutterwave's verify endpoint and the result matches.

## Flow
1. `POST /api/checkout` creates the order (`pending_payment`) and a `payment` row (`initiated`) with a unique `tx_ref` (order number + random suffix) and an idempotency key.
2. Create the Flutterwave payment (hosted checkout link or inline) with `tx_ref`, `amount`, `currency: "NGN"`, customer email/phone/name, `redirect_url` to `/order/[number]`, and `meta.orderId`. Enable card, bank transfer and USSD.
3. **Units:** our database is integer kobo. Flutterwave's examples use **naira (major units)**. Convert in one function, `koboToNaira()` / `nairaToKobo()`, with tests. Confirm the unit in the docs for the version in use.
4. The browser returning to `/order/[number]` (it may carry `status`, `tx_ref`, `transaction_id` params) shows "Confirming payment…" and polls. **The redirect never confirms anything.**
5. `POST /api/webhooks/flutterwave` handles `charge.completed` and then confirms by API.

## Webhook handler
- Read the **raw body**. Check the header per the chosen version, using a constant-time comparison (`crypto.timingSafeEqual`). Wrong or missing -> 401, log only "rejected", never the header value.
- Ignore unrelated events with 200. For `charge.completed`, take `data.id` and `data.tx_ref`.
- **Verify with the API:** call verify by transaction id (or by `tx_ref` via `verify_by_reference`). Require: `status === "successful"`, `tx_ref` matches a known payment, `currency === "NGN"`, and amount **at least** the order total (compare in kobo after conversion). Any mismatch -> mark payment `needs_review`, notify admin, do not confirm.
- **Idempotent:** if the payment is already `succeeded`, return 200 and do nothing. Dedupe on `data.id` and `tx_ref`. One transaction wraps: payment -> `succeeded`, `transitionOrder(..., "confirmed")`, `order_event` insert. Two simultaneous deliveries must produce one confirmation (row lock or unique constraint).
- Respond 200 fast; send emails and notifications after commit.
- Store the verified API response (not just the webhook body) on `payment.raw_event`.

## Failure and edge cases
- Failed or abandoned: order stays `pending_payment`; the order page offers "Try payment again" with a **new** `tx_ref`. The 30-minute expiry job cancels unpaid orders. If a late success arrives for a cancelled order, flag it for admin refund or reinstatement; never silently ignore money.
- Customer paid but webhook missing: admin "Reconcile" button calls verify by `tx_ref`; a scheduled job reconciles `pending_payment` orders older than 5 minutes.
- Never move status backward on out-of-order events.
- **Refunds:** admin only, reason required, full or partial amount, recorded as `order_event` and on `payment`. Call Flutterwave's refund endpoint for the transaction id and treat the refund as pending until Flutterwave reports completion.
- We never see or store card data.

## Config (`.env.example`)
`FLW_PUBLIC_KEY` (may be exposed to the client only if using inline checkout), `FLW_SECRET_KEY` (server only), `FLW_SECRET_HASH` (webhook), plus the API version flag. Test webhooks locally with a tunnel or a webhook inspector.

## Tests
Wrong and missing hash, valid webhook but verify says failed, amount below total, wrong currency, unknown `tx_ref`, replayed event, two concurrent identical webhooks, kobo/naira conversion, paid-with-no-redirect, retry with new `tx_ref`, partial and full refund.
