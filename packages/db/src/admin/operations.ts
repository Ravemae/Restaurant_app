import { and, asc, desc, eq, gte, ilike, or, sql } from "drizzle-orm"

import type { UserRole } from "../auth/accounts"
import { getDb } from "../index"
import {
  category,
  deliveryZone,
  menuItem,
  openingHours,
  order,
  orderItem,
  promoCode,
  setting,
  user,
} from "../schema"

export interface StoreOperationalSettings {
  acceptingOrders: boolean
  busyMode: boolean
  busyBufferMinutes: number
}

export async function getStoreOperationalSettings(): Promise<StoreOperationalSettings> {
  const db = getDb()
  const rows = await db
    .select({ key: setting.key, value: setting.value })
    .from(setting)

  const map = new Map(rows.map((r) => [r.key, r.value]))
  return {
    acceptingOrders: map.get("accepting_orders") !== "false",
    busyMode: map.get("busy_mode") === "true",
    busyBufferMinutes: Number(map.get("busy_buffer_minutes") ?? "0") || 0,
  }
}

export async function setStoreOperationalSettings(
  patch: Partial<StoreOperationalSettings>
): Promise<StoreOperationalSettings> {
  const db = getDb()
  const entries: Array<[string, string]> = []
  if (patch.acceptingOrders !== undefined) {
    entries.push(["accepting_orders", patch.acceptingOrders ? "true" : "false"])
  }
  if (patch.busyMode !== undefined) {
    entries.push(["busy_mode", patch.busyMode ? "true" : "false"])
  }
  if (patch.busyBufferMinutes !== undefined) {
    entries.push([
      "busy_buffer_minutes",
      String(Math.max(0, Math.round(patch.busyBufferMinutes))),
    ])
  }

  for (const [key, value] of entries) {
    await db
      .insert(setting)
      .values({ key, value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: setting.key,
        set: { value, updatedAt: new Date() },
      })
  }

  return getStoreOperationalSettings()
}

export async function getAdminDashboardOverview() {
  const db = getDb()
  const now = new Date()
  const startOfToday = new Date(now)
  startOfToday.setHours(0, 0, 0, 0)

  const sevenDaysAgo = new Date(startOfToday)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)

  const recentOrders = await db
    .select({
      id: order.id,
      number: order.number,
      status: order.status,
      fulfilment: order.fulfilment,
      totalKobo: order.totalKobo,
      placedAt: order.placedAt,
      guestName: order.guestName,
    })
    .from(order)
    .where(gte(order.placedAt, sevenDaysAgo))
    .orderBy(desc(order.placedAt))

  let todayOrders = 0
  let todayRevenueKobo = 0
  let activeKitchenCount = 0
  let pendingPaymentCount = 0

  const dailyBuckets = new Map<
    string,
    { label: string; revenueKobo: number; orders: number }
  >()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(startOfToday)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    const label = d.toLocaleDateString("en-NG", { weekday: "short" })
    dailyBuckets.set(key, { label, revenueKobo: 0, orders: 0 })
  }

  const fulfilmentCounts = { pickup: 0, delivery: 0, dine_in: 0 }

  for (const ord of recentOrders) {
    const isPaid = ord.status !== "pending_payment" && ord.status !== "cancelled" && ord.status !== "refunded"
    if (ord.placedAt >= startOfToday) {
      todayOrders += 1
      if (isPaid) todayRevenueKobo += ord.totalKobo
    }
    if (
      ord.status === "confirmed" ||
      ord.status === "preparing" ||
      ord.status === "ready" ||
      ord.status === "out_for_delivery"
    ) {
      activeKitchenCount += 1
    }
    if (ord.status === "pending_payment") {
      pendingPaymentCount += 1
    }

    const dayKey = ord.placedAt.toISOString().slice(0, 10)
    const bucket = dailyBuckets.get(dayKey)
    if (bucket) {
      bucket.orders += 1
      if (isPaid) bucket.revenueKobo += ord.totalKobo
    }

    if (ord.fulfilment in fulfilmentCounts) {
      fulfilmentCounts[ord.fulfilment as keyof typeof fulfilmentCounts] += 1
    }
  }

  const topDishes = await db
    .select({
      name: orderItem.nameSnapshot,
      quantity: sql<number>`cast(sum(${orderItem.quantity}) as int)`,
      revenueKobo: sql<number>`cast(sum(${orderItem.lineTotalKobo}) as int)`,
    })
    .from(orderItem)
    .groupBy(orderItem.nameSnapshot)
    .orderBy(desc(sql`sum(${orderItem.quantity})`))
    .limit(5)

  return {
    todayOrders,
    todayRevenueKobo,
    activeKitchenCount,
    pendingPaymentCount,
    dailySeries: Array.from(dailyBuckets.entries()).map(([date, v]) => ({
      date,
      ...v,
    })),
    fulfilmentCounts,
    topDishes,
    recentOrders: recentOrders.slice(0, 8),
  }
}

export async function listKitchenOrders() {
  const db = getDb()
  return db.query.order.findMany({
    orderBy: [desc(order.placedAt)],
    limit: 60,
    with: {
      items: {
        with: {
          options: true,
        },
      },
      deliveryZone: true,
    },
  })
}

export async function listAdminMenuItems(params?: {
  search?: string
  categorySlug?: string
}) {
  const db = getDb()
  const conditions = []

  if (params?.search?.trim()) {
    const pattern = `%${params.search.trim()}%`
    conditions.push(
      or(ilike(menuItem.name, pattern), ilike(menuItem.slug, pattern))
    )
  }

  if (params?.categorySlug?.trim()) {
    conditions.push(eq(category.slug, params.categorySlug.trim()))
  }

  const rows = await db
    .select({
      id: menuItem.id,
      name: menuItem.name,
      slug: menuItem.slug,
      priceKobo: menuItem.priceKobo,
      isAvailable: menuItem.isAvailable,
      isFeatured: menuItem.isFeatured,
      prepMinutes: menuItem.prepMinutes,
      spiceLevel: menuItem.spiceLevel,
      categoryName: category.name,
      categoryId: category.id,
    })
    .from(menuItem)
    .innerJoin(category, eq(menuItem.categoryId, category.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(asc(category.sortOrder), asc(menuItem.name))

  return rows
}

export async function listAdminCategories() {
  const db = getDb()
  return db
    .select({ id: category.id, name: category.name, slug: category.slug })
    .from(category)
    .orderBy(asc(category.sortOrder))
}

export async function updateMenuItemQuick(params: {
  id: string
  priceKobo?: number
  isAvailable?: boolean
}) {
  const db = getDb()
  const updates: Record<string, unknown> = { updatedAt: new Date() }
  if (params.priceKobo !== undefined) {
    updates.priceKobo = Math.max(0, Math.round(params.priceKobo))
  }
  if (params.isAvailable !== undefined) {
    updates.isAvailable = params.isAvailable
  }

  const [updated] = await db
    .update(menuItem)
    .set(updates)
    .where(eq(menuItem.id, params.id))
    .returning({
      id: menuItem.id,
      priceKobo: menuItem.priceKobo,
      isAvailable: menuItem.isAvailable,
    })

  return updated ?? null
}

export async function createAdminMenuItem(input: {
  categoryId: string
  name: string
  slug: string
  description: string
  priceKobo: number
  prepMinutes: number
  spiceLevel: number
  isAvailable: boolean
}) {
  const db = getDb()
  const [created] = await db
    .insert(menuItem)
    .values({
      categoryId: input.categoryId,
      name: input.name.trim(),
      slug: input.slug.trim().toLowerCase(),
      description: input.description.trim(),
      priceKobo: Math.max(0, Math.round(input.priceKobo)),
      prepMinutes: Math.max(1, Math.round(input.prepMinutes)),
      spiceLevel: Math.min(3, Math.max(0, Math.round(input.spiceLevel))),
      isAvailable: input.isAvailable,
    })
    .returning()

  return created ?? null
}

export async function listAdminDeliveryZones() {
  const db = getDb()
  return db.select().from(deliveryZone).orderBy(asc(deliveryZone.name))
}

export async function updateDeliveryZoneAdmin(params: {
  id: string
  feeKobo?: number
  minOrderKobo?: number
  etaMinutes?: number
  isActive?: boolean
}) {
  const db = getDb()
  const updates: Record<string, unknown> = { updatedAt: new Date() }
  if (params.feeKobo !== undefined) updates.feeKobo = params.feeKobo
  if (params.minOrderKobo !== undefined) {
    updates.minOrderKobo = params.minOrderKobo
  }
  if (params.etaMinutes !== undefined) updates.etaMinutes = params.etaMinutes
  if (params.isActive !== undefined) updates.isActive = params.isActive

  const [updated] = await db
    .update(deliveryZone)
    .set(updates)
    .where(eq(deliveryZone.id, params.id))
    .returning()
  return updated ?? null
}

export async function listAdminPromoCodes() {
  const db = getDb()
  return db.select().from(promoCode).orderBy(desc(promoCode.createdAt))
}

export async function createPromoCodeAdmin(input: {
  code: string
  type: "percent" | "fixed"
  value: number
  minOrderKobo: number
  maxUses?: number | null
}) {
  const db = getDb()
  const [created] = await db
    .insert(promoCode)
    .values({
      code: input.code.trim().toUpperCase(),
      type: input.type,
      value: Math.round(input.value),
      minOrderKobo: Math.max(0, Math.round(input.minOrderKobo)),
      maxUses: input.maxUses ?? null,
    })
    .returning()
  return created ?? null
}

export async function togglePromoCodeAdmin(id: string, active: boolean) {
  const db = getDb()
  const [updated] = await db
    .update(promoCode)
    .set({
      endsAt: active ? null : new Date(),
      updatedAt: new Date(),
    })
    .where(eq(promoCode.id, id))
    .returning()
  return updated ?? null
}

export async function listOpeningHoursAdmin() {
  const db = getDb()
  return db
    .select()
    .from(openingHours)
    .orderBy(asc(openingHours.weekday))
}

export async function updateOpeningHourAdmin(params: {
  id: string
  opens?: string
  closes?: string
  isClosed?: boolean
}) {
  const db = getDb()
  const updates: Record<string, unknown> = { updatedAt: new Date() }
  if (params.opens !== undefined) updates.opens = params.opens
  if (params.closes !== undefined) updates.closes = params.closes
  if (params.isClosed !== undefined) updates.isClosed = params.isClosed

  const [updated] = await db
    .update(openingHours)
    .set(updates)
    .where(eq(openingHours.id, params.id))
    .returning()
  return updated ?? null
}

export async function listAdminUsers() {
  const db = getDb()
  return db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(desc(user.createdAt))
    .limit(100)
}

export async function updateUserRoleAdmin(targetUserId: string, role: UserRole) {
  const db = getDb()
  const [updated] = await db
    .update(user)
    .set({ role, updatedAt: new Date() })
    .where(eq(user.id, targetUserId))
    .returning({ id: user.id, role: user.role })
  return updated ?? null
}
