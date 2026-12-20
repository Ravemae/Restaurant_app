---
name: database-and-schema
description: Design, migrate, seed and query the PostgreSQL database with Drizzle ORM for the ordering system. Use for any work on tables, columns, relations, migrations, seed data, queries, indexes, transactions, money handling, performance of a query, or when the user says "database", "schema", "model", "migration", "seed", "Postgres", or "Drizzle".
---

# Database and Schema

Spec: `docs/03-DATA-MODEL.md`. Do not deviate without updating that file in the same change.

## Setup (Phase 1)
- Create `packages/db` (workspace) containing `schema/`, `migrations/`, `seed/`, `index.ts` (client), and `env.ts` (Zod-validated `DATABASE_URL`).
- Use a pooled connection string for the app and a direct one for migrations. Never create a client at module top level in a way that opens a connection per request on serverless.
- Local development: Docker Postgres or a Neon branch. CI runs migrations on a fresh database.

## Rules
1. **Migrations only.** `drizzle-kit generate`, review the SQL, commit it. Never edit an applied migration; add a new one. Destructive changes (drop, type change) use expand/contract: add, backfill, switch, drop later.
2. **Money = integer kobo.** Column suffix `_kobo`. CHECK constraints for non-negative values and the total equation.
3. **Snapshots.** `order_item` and `order_item_option` copy name and price at purchase.
4. **Transactions** for anything that touches more than one row group: placing an order, status transitions, payment confirmation, refunds.
5. **Idempotency.** `payment.reference` and `idempotency_key` are unique; handlers must be safe to run twice.
6. **Constraints over code.** Use FKs, unique, CHECK and enums for invariants. Application checks are a second layer.
7. **Indexes** for every foreign key you query by and for each listed filter/sort. Verify slow queries with `EXPLAIN ANALYZE`.
8. **Soft delete** menu data (`archived_at`) so old orders keep their references. Never hard-delete orders.
9. **Queries live in `packages/db/queries/`** as typed functions. Components and route handlers call those, not raw SQL.
10. **No N+1.** Fetch categories with items and images in one query using relations or joins.

## Seeds
Idempotent upserts keyed by slug. Seed order: categories, dietary tags, option groups, menu items, images, delivery zones, hours, settings, admin user (email and password from env, only in non-production unless explicitly run). Placeholder prices stay unavailable until confirmed (see `docs/06-MENU-SEED.md`).

## Testing
Use a throwaway database per test run (transaction rollback or fresh schema). Test: order total calculation, status machine illegal transitions, duplicate webhook handling, price snapshot immutability.

## Review checklist
- [ ] Migration SQL read line by line, rollback plan noted.
- [ ] Types exported from the schema, no hand-written duplicate types.
- [ ] No secrets in logs or seeds.
- [ ] `docs/03-DATA-MODEL.md` updated.
