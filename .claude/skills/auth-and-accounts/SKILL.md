---
name: auth-and-accounts
description: Implement sign-up, login, sessions, OAuth, password reset, roles (customer, staff, admin), protected routes, guest checkout, saved addresses and order history. Use for anything about users, authentication, authorization, permissions, middleware/route guards, profile pages, or when the user says "login", "sign up", "account", "role", "admin only", or "guest".
---

# Auth and Accounts

Default library: **Better Auth** with the Drizzle adapter (decision logged in `docs/01-PLAN.md`; confirm the current API in its docs before coding, do not rely on memory).

## Requirements
- Email + password (strong hashing handled by the library), Google sign-in, password reset by email, email verification before first saved-address or review. Phone OTP is a later add-on.
- Roles on `user.role`: `customer` (default), `staff` (kitchen board), `admin` (everything). Roles are changed only by an admin in `/admin/users` or by the seed.
- **Guest checkout** must always work. A guest order stores name, email, phone; the order page is reachable through a signed, unguessable token link. After checkout, offer "create an account to track orders" and link the guest order by email on sign-up.

## Authorization (defense in depth)
1. **Middleware / proxy layer:** redirect unauthenticated users away from `/account/*` and `/admin/*`. Check this version of Next's docs for the current name and shape of middleware.
2. **Server layer:** every server action and route handler re-checks the session and role. Never rely on hidden buttons.
3. **Data layer:** queries for customer data take `userId` and filter by it. A customer can never read another user's order by guessing a number.
Write one helper per level: `requireUser()`, `requireRole("staff" | "admin")`, `assertOwnsOrder(orderId)`.

## Security checklist
- Cookies: `httpOnly`, `secure`, `sameSite=lax`. CSRF protection on mutating routes.
- Rate-limit login, sign-up, password reset and OTP endpoints.
- Generic error messages for login failures; no account enumeration.
- Validate every input with Zod. Normalize emails to lowercase.
- Never put the session or role in `localStorage`. Never log tokens or passwords.
- Admin actions write an audit row (who, what, when).

## UX
Forms use inline validation, show/hide password, correct `autocomplete` attributes, a visible loading state, and preserve the cart through login. After login return the user to where they were (`?next=` validated against an allowlist of internal paths).

## Tests
Role matrix test (customer/staff/admin/anonymous against each protected route and action), guest-to-account linking, password reset expiry, ownership checks.
