import { desc, sql } from "drizzle-orm"
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

import { user } from "./auth"
import { menuItem, option } from "./catalog"

export const fulfilmentEnum = pgEnum("fulfilment_type", [
  "pickup",
  "delivery",
  "dine_in",
])

export const orderStatusEnum = pgEnum("order_status", [
  "pending_payment",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "picked_up",
  "cancelled",
  "refunded",
])

export const paymentStatusEnum = pgEnum("payment_status", [
  "initiated",
  "succeeded",
  "failed",
  "needs_review",
  "refunded",
])

export const promoTypeEnum = pgEnum("promo_type", ["percent", "fixed"])

export const deliveryZone = pgTable("delivery_zone", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  feeKobo: integer("fee_kobo").notNull(),
  minOrderKobo: integer("min_order_kobo").default(0).notNull(),
  etaMinutes: integer("eta_minutes").default(45).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
})

export const promoCode = pgTable("promo_code", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(),
  type: promoTypeEnum("type").notNull(),
  value: integer("value").notNull(),
  minOrderKobo: integer("min_order_kobo").default(0).notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  maxUses: integer("max_uses"),
  usedCount: integer("used_count").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
})

export const address = pgTable(
  "address",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    line1: text("line1").notNull(),
    line2: text("line2"),
    area: text("area").notNull(),
    landmark: text("landmark"),
    phone: text("phone").notNull(),
    isDefault: boolean("is_default").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("address_user_idx").on(table.userId)]
)

export const order = pgTable(
  "order",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    number: text("number").notNull().unique(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    guestName: text("guest_name").notNull(),
    guestEmail: text("guest_email").notNull(),
    guestPhone: text("guest_phone").notNull(),
    fulfilment: fulfilmentEnum("fulfilment").notNull(),
    tableLabel: text("table_label"),
    addressSnapshot: jsonb("address_snapshot").$type<Record<
      string,
      unknown
    > | null>(),
    deliveryZoneId: uuid("delivery_zone_id").references(() => deliveryZone.id, {
      onDelete: "restrict",
    }),
    status: orderStatusEnum("status").default("pending_payment").notNull(),
    subtotalKobo: integer("subtotal_kobo").notNull(),
    deliveryFeeKobo: integer("delivery_fee_kobo").default(0).notNull(),
    discountKobo: integer("discount_kobo").default(0).notNull(),
    totalKobo: integer("total_kobo").notNull(),
    promoCodeId: uuid("promo_code_id").references(() => promoCode.id, {
      onDelete: "restrict",
    }),
    note: text("note"),
    handoverCode: text("handover_code"),
    handoverVerifiedAt: timestamp("handover_verified_at", {
      withTimezone: true,
    }),
    placedAt: timestamp("placed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    scheduledFor: timestamp("scheduled_for", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("order_user_placed_idx").on(table.userId, desc(table.placedAt)),
    index("order_status_placed_idx").on(table.status, table.placedAt),
    check("order_subtotal_non_neg", sql`${table.subtotalKobo} >= 0`),
    check("order_delivery_non_neg", sql`${table.deliveryFeeKobo} >= 0`),
    check("order_discount_non_neg", sql`${table.discountKobo} >= 0`),
    check(
      "order_total_eq",
      sql`${table.totalKobo} = ${table.subtotalKobo} + ${table.deliveryFeeKobo} - ${table.discountKobo}`
    ),
  ]
)

export const orderItem = pgTable(
  "order_item",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => order.id, { onDelete: "cascade" }),
    menuItemId: uuid("menu_item_id")
      .notNull()
      .references(() => menuItem.id, { onDelete: "restrict" }),
    nameSnapshot: text("name_snapshot").notNull(),
    unitPriceKobo: integer("unit_price_kobo").notNull(),
    quantity: integer("quantity").notNull(),
    lineTotalKobo: integer("line_total_kobo").notNull(),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("order_item_order_idx").on(table.orderId),
    check("order_item_unit_price_non_neg", sql`${table.unitPriceKobo} >= 0`),
    check(
      "order_item_quantity_range",
      sql`${table.quantity} >= 1 AND ${table.quantity} <= 50`
    ),
    check("order_item_line_total_non_neg", sql`${table.lineTotalKobo} >= 0`),
  ]
)

export const orderItemOption = pgTable(
  "order_item_option",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderItemId: uuid("order_item_id")
      .notNull()
      .references(() => orderItem.id, { onDelete: "cascade" }),
    optionId: uuid("option_id")
      .notNull()
      .references(() => option.id, { onDelete: "restrict" }),
    nameSnapshot: text("name_snapshot").notNull(),
    priceDeltaKobo: integer("price_delta_kobo").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("order_item_option_item_idx").on(table.orderItemId)]
)

export const orderEvent = pgTable(
  "order_event",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => order.id, { onDelete: "cascade" }),
    fromStatus: orderStatusEnum("from_status"),
    toStatus: orderStatusEnum("to_status").notNull(),
    actorId: text("actor_id").references(() => user.id, {
      onDelete: "set null",
    }),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("order_event_order_idx").on(table.orderId)]
)

export const payment = pgTable(
  "payment",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => order.id, { onDelete: "restrict" }),
    provider: text("provider").default("flutterwave").notNull(),
    reference: text("reference").notNull().unique(),
    providerTransactionId: text("provider_transaction_id"),
    amountKobo: integer("amount_kobo").notNull(),
    currency: text("currency").default("NGN").notNull(),
    status: paymentStatusEnum("status").default("initiated").notNull(),
    rawEvent: jsonb("raw_event").$type<Record<string, unknown> | null>(),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("payment_order_idx").on(table.orderId)]
)

export const review = pgTable(
  "review",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .unique()
      .references(() => order.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    rating: integer("rating").notNull(),
    body: text("body"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    check("review_rating_range", sql`${table.rating} >= 1 AND ${table.rating} <= 5`),
  ]
)
