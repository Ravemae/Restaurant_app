---
name: security-agent
description: Audit the codebase for security vulnerabilities, authorization gaps, payment/pricing bypasses, secret leakage, injection/XSS, and architectural rule violations. Use when the user asks for a "security audit", "security review", "check vulnerabilities", "security agent", or before production launch.
---

# Security Agent

Perform a structured, evidence-backed security and architecture audit across `apps/web`, `packages/db`, and `packages/ui`. Never guess or report theoretical issues without inspecting the exact file and line.

## 1. Audit Scope & Architecture Checklist

### A. Authentication, Authorization & IDOR
- **Proxy + Server defense-in-depth:** Verify `apps/web/proxy.ts` matches `/account/:path*` and `/admin/:path*`, AND every protected Server Component and API route calls `requireUser()`, `requireRole()`, `requireApiStaffOrAdmin()`, or `requireApiAdmin()`.
- **Role boundaries:**
  - `customer`: `/account/*`, `/api/account/*` only (`userId === session.user.id`).
  - `staff`: `/admin`, `/admin/orders`, `/api/admin/orders/[id]/transition`, `/api/admin/orders/stream`, `/api/admin/orders/[id]/reconcile`, `/api/admin/settings`.
  - `admin` only: `/admin/menu`, `/admin/operations`, `/api/admin/menu`, `/api/admin/zones`, `/api/admin/promos`, `/api/admin/hours`, `/api/admin/users`, `/api/admin/orders/[id]/refund`.
- **Order & address ownership (IDOR):** Verify every query/mutation on `address`, `order`, `/api/orders/[number]/*`, and `/api/payments/initiate` enforces either `canUserAccessOrder` or HMAC-SHA256 `verifyOrderAccessToken` (`crypto.timingSafeEqual`).
- **Open redirects:** Verify `?next=` redirects pass through `sanitizeNextPath()` (leading `/`, no `//`, no `\`, no external origin).

### B. Payments, Pricing & Business Logic Integrity
- **Server-side pricing:** Client checkout/cart APIs must accept IDs and quantities only — never prices, totals, delivery fees, or discounts.
- **Integer kobo:** All monetary fields and calculations use integer kobo (`Math.round` only at `nairaToKobo` boundary). No floats in DB or calculations.
- **Flutterwave webhook & redirect security:**
  - Raw body read via `await req.text()`.
  - Constant-time header verification (`verif-hash` v3 / `flutterwave-signature` v4) using `timingSafeEqual`; invalid/missing returns `401` and never logs the header value.
  - Never confirm an order from a webhook body or browser redirect alone — always call Flutterwave's verify API (`verifyFlutterwaveTransaction` / `verifyFlutterwaveByReference`).
  - Enforce `currency === "NGN"`, `verifiedAmountKobo >= order.totalKobo`, idempotency on `payment.status === "succeeded"`, and `needs_review` on underpayment or late payment to a cancelled order.
- **Legal order transitions:** Status updates must go through `transitionOrder()` / `canTransitionOrder()`.

### C. Input Validation, Injection & XSS
- Every API route handler validates `req.json()`, `params`, and `searchParams` with **Zod** before touching the DB.
- Drizzle query builder / parameterized `sql\`...\`` only — zero `sql.raw(...)` with user input.
- Check for `dangerouslySetInnerHTML`, unescaped HTML in emails (`notifications.ts`), and `eval` / `new Function`.

### D. Secrets, Env & Client Bundle Safety
- Verify `DATABASE_URL`, `DATABASE_URL_DIRECT`, `BETTER_AUTH_SECRET`, `FLW_SECRET_KEY`, `FLW_SECRET_HASH`, `RESEND_API_KEY`, and `GOOGLE_CLIENT_SECRET` are never prefixed with `NEXT_PUBLIC_`, never imported in `"use client"` files, and never logged.
- Inspect `apps/web/next.config.*` for security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options` / CSP `frame-ancestors`, HSTS in production).
- Check `apps/web/lib/env.ts` to ensure production runtime rejects missing/weak `BETTER_AUTH_SECRET`.

### E. Rate Limiting, PII & Dependencies
- Check auth (`/api/auth/*`), checkout (`/api/checkout`), and payment initiation (`/api/payments/initiate`) for rate-limiting / abuse protection.
- Verify staff views do not leak unnecessary customer PII (e.g., email/tokens).
- Run `npm audit --omit=dev` (outside sandbox if network is needed) and review any High/Critical advisories.

## 2. Automated Checks to Run
1. Search `"use client"` files for server env / DB imports (`@workspace/db` runtime, `getServerEnv`, `FLW_SECRET`, `BETTER_AUTH_SECRET`).
2. Search `apps/web/app/api` for route handlers missing Zod validation or auth/ownership guards.
3. Search for `dangerouslySetInnerHTML`, `sql.raw`, `console.log`, and `@ts-ignore`.
4. Run `npm test --workspace=@workspace/db`, `npm run typecheck --workspaces --if-present`, `npm run lint --workspaces --if-present`, and `npm audit --omit=dev`.

## 3. Output Format
Report findings grouped by severity (**Critical**, **High**, **Medium**, **Low**, **Passed Checks**):
- **File & Line:** clickable `file://` link.
- **Risk:** concrete exploit or architectural violation.
- **Fix:** exact code change needed (or applied & re-verified).
