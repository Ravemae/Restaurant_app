import { randomInt, timingSafeEqual } from "node:crypto"
import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm"

import { getDb } from "../index"
import {
  deliveryZone,
  itemOptionGroup,
  menuItem,
  openingHours,
  order,
  orderEvent,
  orderItem,
  orderItemOption,
  promoCode,
  setting,
} from "../schema/index"
import type { OrderStatus } from "./order-machine"
import {
  calculateCartPricing,
  type CartInputLine,
  type FulfilmentType,
  type PricingMenuItem,
} from "./pricing"

export function generateHandoverCode(): string {
  return String(randomInt(100000, 1000000))
}

export async function getActiveDeliveryZones() {
  const db = getDb()
  return db
    .select()
    .from(deliveryZone)
    .where(eq(deliveryZone.isActive, true))
    .orderBy(asc(deliveryZone.feeKobo))
}

export async function isShopOpenNow(now = new Date()): Promise<{
  open: boolean
  reason?: string
}> {
  const db = getDb()
  const [acceptingRow] = await db
    .select()
    .from(setting)
    .where(eq(setting.key, "accepting_orders"))
    .limit(1)

  if (
    acceptingRow &&
    (acceptingRow.value === false || acceptingRow.value === "false")
  ) {
    return {
      open: false,
      reason: "The kitchen is currently paused and not accepting new orders.",
    }
  }

  const weekday = now.getDay()
  const [hours] = await db
    .select()
    .from(openingHours)
    .where(eq(openingHours.weekday, weekday))
    .limit(1)

  if (!hours) return { open: true }
  // Opening-hours time gate temporarily bypassed for checkout testing (re-enable before launch).
  return { open: true }
}

export async function priceCartFromDb(params: {
  inputLines: CartInputLine[]
  fulfilment: FulfilmentType
  deliveryZoneId?: string | null
  promoCodeStr?: string | null
  now?: Date
}) {
  const db = getDb()
  const itemIds = Array.from(
    new Set(params.inputLines.map((l) => l.menuItemId))
  )

  const items =
    itemIds.length > 0
      ? await db.query.menuItem.findMany({
          where: and(inArray(menuItem.id, itemIds), isNull(menuItem.archivedAt)),
          with: {
            tags: { with: { tag: true } },
            optionGroups: {
              orderBy: [asc(itemOptionGroup.sortOrder)],
              with: {
                optionGroup: {
                  with: { options: true },
                },
              },
            },
          },
        })
      : []

  const menuById = new Map<string, PricingMenuItem>()
  for (const row of items) {
    menuById.set(row.id, {
      id: row.id,
      slug: row.slug,
      name: row.name,
      priceKobo: row.priceKobo,
      prepMinutes: row.prepMinutes,
      isAvailable: row.isAvailable,
      isAgeRestricted: row.tags.some((t) => t.tag.slug === "18+"),
      optionGroups: row.optionGroups.map((og) => ({
        id: og.optionGroup.id,
        name: og.optionGroup.name,
        minSelect: og.optionGroup.minSelect,
        maxSelect: og.optionGroup.maxSelect,
        options: og.optionGroup.options.map((opt) => ({
          id: opt.id,
          name: opt.name,
          priceDeltaKobo: opt.priceDeltaKobo,
          isAvailable: opt.isAvailable,
        })),
      })),
    })
  }

  let zone = null
  if (params.fulfilment === "delivery" && params.deliveryZoneId) {
    const [z] = await db
      .select()
      .from(deliveryZone)
      .where(eq(deliveryZone.id, params.deliveryZoneId))
      .limit(1)
    zone = z ?? null
  }

  let promo = null
  const normalizedPromo = params.promoCodeStr?.trim().toUpperCase()
  if (normalizedPromo) {
    const [p] = await db
      .select()
      .from(promoCode)
      .where(eq(promoCode.code, normalizedPromo))
      .limit(1)
    promo = p ?? null
  }

  const [bufferRow] = await db
    .select()
    .from(setting)
    .where(eq(setting.key, "prep_buffer_minutes"))
    .limit(1)
  const prepBufferMinutes =
    typeof bufferRow?.value === "number" ? bufferRow.value : 15

  const result = calculateCartPricing({
    inputLines: params.inputLines,
    menuById,
    fulfilment: params.fulfilment,
    zone,
    promo,
    prepBufferMinutes,
    now: params.now,
  })

  if (normalizedPromo && !promo) {
    result.errors.push(`Promo code ${normalizedPromo} was not found.`)
  }

  return { ...result, promoId: promo?.id ?? null }
}

function generateOrderNumber(now = new Date()): string {
  const yy = String(now.getFullYear()).slice(-2)
  const mm = String(now.getMonth() + 1).padStart(2, "0")
  const dd = String(now.getDate()).padStart(2, "0")
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `NK-${yy}${mm}${dd}-${rand}`
}

export type CreateCheckoutOrderInput = {
  inputLines: CartInputLine[]
  fulfilment: FulfilmentType
  tableLabel?: string | null
  deliveryZoneId?: string | null
  addressSnapshot?: Record<string, unknown> | null
  guestName: string
  guestEmail: string
  guestPhone: string
  promoCodeStr?: string | null
  note?: string | null
  ageConfirmed?: boolean
  userId?: string | null
}

export async function createOrderFromCheckout(
  input: CreateCheckoutOrderInput
) {
  const now = new Date()
  const shop = await isShopOpenNow(now)
  if (!shop.open) {
    throw new Error(shop.reason ?? "The kitchen is currently closed.")
  }

  const priced = await priceCartFromDb({
    inputLines: input.inputLines,
    fulfilment: input.fulfilment,
    deliveryZoneId: input.deliveryZoneId,
    promoCodeStr: input.promoCodeStr,
    now,
  })

  if (priced.errors.length > 0) {
    throw new Error(priced.errors[0]!)
  }

  if (priced.hasAgeRestrictedItems && !input.ageConfirmed) {
    throw new Error(
      "You must confirm you are 18+ to order age-restricted drinks."
    )
  }

  if (input.fulfilment === "dine_in" && !input.tableLabel?.trim()) {
    throw new Error("Please enter your table number for dine-in orders.")
  }

  const db = getDb()

  return db.transaction(async (tx) => {
    const number = generateOrderNumber(now)

    const [createdOrder] = await tx
      .insert(order)
      .values({
        number,
        userId: input.userId ?? null,
        guestName: input.guestName.trim(),
        guestEmail: input.guestEmail.trim().toLowerCase(),
        guestPhone: input.guestPhone.trim(),
        fulfilment: input.fulfilment,
        tableLabel: input.tableLabel?.trim() || null,
        addressSnapshot: input.addressSnapshot ?? null,
        deliveryZoneId:
          input.fulfilment === "delivery"
            ? (input.deliveryZoneId ?? null)
            : null,
        status: "pending_payment",
        subtotalKobo: priced.subtotalKobo,
        deliveryFeeKobo: priced.deliveryFeeKobo,
        discountKobo: priced.discountKobo,
        totalKobo: priced.totalKobo,
        promoCodeId: priced.promoId,
        note: input.note?.trim() || null,
        handoverCode: generateHandoverCode(),
        placedAt: now,
      })
      .returning()

    if (!createdOrder) {
      throw new Error("Failed to create order.")
    }

    for (const line of priced.lines) {
      const [createdLine] = await tx
        .insert(orderItem)
        .values({
          orderId: createdOrder.id,
          menuItemId: line.menuItemId,
          nameSnapshot: line.name,
          unitPriceKobo: line.unitPriceKobo,
          quantity: line.quantity,
          lineTotalKobo: line.lineTotalKobo,
          note: line.note?.trim() || null,
        })
        .returning()

      if (createdLine && line.options.length > 0) {
        await tx.insert(orderItemOption).values(
          line.options.map((opt) => ({
            orderItemId: createdLine.id,
            optionId: opt.id,
            nameSnapshot: opt.name,
            priceDeltaKobo: opt.priceDeltaKobo,
          }))
        )
      }
    }

    await tx.insert(orderEvent).values({
      orderId: createdOrder.id,
      fromStatus: null,
      toStatus: "pending_payment",
      actorId: input.userId ?? null,
      reason: "Order created from checkout",
    })

    if (priced.promoId && priced.discountKobo > 0) {
      await tx
        .update(promoCode)
        .set({
          usedCount: sql`${promoCode.usedCount} + 1`,
          updatedAt: now,
        })
        .where(eq(promoCode.id, priced.promoId))
    }

    return {
      orderId: createdOrder.id,
      orderNumber: createdOrder.number,
      status: createdOrder.status,
      totalKobo: createdOrder.totalKobo,
      etaMinutes: priced.etaMinutes,
    }
  })
}

export async function getOrderByNumber(orderNumber: string) {
  const db = getDb()
  return db.query.order.findFirst({
    where: eq(order.number, orderNumber),
    with: {
      deliveryZone: true,
      items: {
        with: {
          options: true,
        },
      },
      events: true,
    },
  })
}

export interface HandoverOrderQueueItem {
  id: string
  number: string
  status: string
  fulfilment: string
  tableLabel: string | null
  guestName: string
  guestPhone: string
  totalKobo: number
  placedAt: Date
  handoverVerifiedAt: Date | null
}

export async function listOrdersAwaitingHandover(): Promise<
  HandoverOrderQueueItem[]
> {
  const db = getDb()
  return db
    .select({
      id: order.id,
      number: order.number,
      status: order.status,
      fulfilment: order.fulfilment,
      tableLabel: order.tableLabel,
      guestName: order.guestName,
      guestPhone: order.guestPhone,
      totalKobo: order.totalKobo,
      placedAt: order.placedAt,
      handoverVerifiedAt: order.handoverVerifiedAt,
    })
    .from(order)
    .where(
      inArray(order.status, [
        "confirmed",
        "preparing",
        "ready",
        "out_for_delivery",
      ])
    )
    .orderBy(desc(order.placedAt))
}

function safeOtpMatch(expected: string, provided: string): boolean {
  const a = Buffer.from(expected, "utf8")
  const b = Buffer.from(provided, "utf8")
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export async function verifyAndCompleteHandover(params: {
  orderNumber: string
  code: string
  actorId: string
}): Promise<{
  ok: true
  orderNumber: string
  status: OrderStatus
  guestName: string
  fulfilment: string
}> {
  const normalizedNumber = params.orderNumber.trim().toUpperCase()
  const normalizedCode = params.code.trim()
  const db = getDb()

  return db.transaction(async (tx) => {
    const [current] = await tx
      .select({
        id: order.id,
        number: order.number,
        status: order.status,
        fulfilment: order.fulfilment,
        guestName: order.guestName,
        handoverCode: order.handoverCode,
        handoverVerifiedAt: order.handoverVerifiedAt,
      })
      .from(order)
      .where(sql`upper(${order.number}) = ${normalizedNumber}`)
      .limit(1)

    if (!current) {
      throw new Error(`Order ${normalizedNumber} not found.`)
    }

    if (
      current.status === "delivered" ||
      current.status === "picked_up" ||
      current.handoverVerifiedAt
    ) {
      throw new Error(
        `Order ${current.number} has already been handed over.`
      )
    }

    if (current.status === "pending_payment") {
      throw new Error(
        `Order ${current.number} has not been paid yet.`
      )
    }

    if (current.status === "cancelled" || current.status === "refunded") {
      throw new Error(
        `Order ${current.number} is ${current.status} and cannot be handed over.`
      )
    }

    if (!current.handoverCode) {
      throw new Error(
        `Order ${current.number} does not have a handover code yet.`
      )
    }

    if (!safeOtpMatch(current.handoverCode, normalizedCode)) {
      throw new Error("Invalid handover OTP code. Please double-check with the customer.")
    }

    const fromStatus = current.status as OrderStatus
    const nextStatus: OrderStatus =
      current.fulfilment === "delivery" ? "delivered" : "picked_up"
    const now = new Date()

    await tx
      .update(order)
      .set({
        status: nextStatus,
        handoverVerifiedAt: now,
        updatedAt: now,
      })
      .where(eq(order.id, current.id))

    await tx.insert(orderEvent).values({
      orderId: current.id,
      fromStatus,
      toStatus: nextStatus,
      actorId: params.actorId,
      reason: "Handover OTP verified by staff",
    })

    return {
      ok: true,
      orderNumber: current.number,
      status: nextStatus,
      guestName: current.guestName,
      fulfilment: current.fulfilment,
    }
  })
}
