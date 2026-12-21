import { and, desc, eq, isNull, sql } from "drizzle-orm"
import { getDb } from "../index"
import { address, order, user } from "../schema"

export type UserRole = "customer" | "staff" | "admin"

export interface UserProfileRecord {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  role: UserRole
  phone: string | null
  createdAt: Date
}

export interface UserAddressRecord {
  id: string
  userId: string
  label: string
  line1: string
  line2: string | null
  area: string
  landmark: string | null
  phone: string
  isDefault: boolean
}

export interface UserOrderSummary {
  id: string
  number: string
  status: string
  fulfilment: string
  totalKobo: number
  placedAt: Date
  handoverCode: string | null
  handoverVerifiedAt: Date | null
}

export function normalizeNigerianPhone(raw: string): string {
  const digits = raw.replace(/[\s\-()]/g, "")
  if (digits.startsWith("+234")) return digits
  if (digits.startsWith("234") && digits.length >= 13) return `+${digits}`
  if (digits.startsWith("0") && digits.length === 11) {
    return `+234${digits.slice(1)}`
  }
  return digits
}

export function canUserAccessOrder(input: {
  orderUserId: string | null
  sessionUserId: string | null
  sessionRole: UserRole | null
}): boolean {
  if (!input.sessionUserId) return false
  if (input.sessionRole === "staff" || input.sessionRole === "admin") {
    return true
  }
  return input.orderUserId !== null && input.orderUserId === input.sessionUserId
}

export async function getUserProfile(
  userId: string
): Promise<UserProfileRecord | null> {
  const db = getDb()
  const [row] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      image: user.image,
      role: user.role,
      phone: user.phone,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1)

  return row ?? null
}

export async function updateUserProfile(
  userId: string,
  input: { name: string; phone?: string | null }
): Promise<UserProfileRecord | null> {
  const db = getDb()
  const normalizedPhone = input.phone?.trim()
    ? normalizeNigerianPhone(input.phone.trim())
    : null

  const [updated] = await db
    .update(user)
    .set({
      name: input.name.trim(),
      phone: normalizedPhone,
      updatedAt: new Date(),
    })
    .where(eq(user.id, userId))
    .returning({
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      image: user.image,
      role: user.role,
      phone: user.phone,
      createdAt: user.createdAt,
    })

  return updated ?? null
}

export async function listUserAddresses(
  userId: string
): Promise<UserAddressRecord[]> {
  const db = getDb()
  return db
    .select({
      id: address.id,
      userId: address.userId,
      label: address.label,
      line1: address.line1,
      line2: address.line2,
      area: address.area,
      landmark: address.landmark,
      phone: address.phone,
      isDefault: address.isDefault,
    })
    .from(address)
    .where(eq(address.userId, userId))
    .orderBy(desc(address.isDefault), desc(address.createdAt))
}

export async function createUserAddress(
  userId: string,
  input: {
    label: string
    line1: string
    line2?: string | null
    area: string
    landmark?: string | null
    phone: string
    isDefault?: boolean
  }
): Promise<UserAddressRecord> {
  const db = getDb()
  const phone = normalizeNigerianPhone(input.phone.trim())

  return db.transaction(async (tx) => {
    const existing = await tx
      .select({ id: address.id })
      .from(address)
      .where(eq(address.userId, userId))
      .limit(1)

    const shouldBeDefault = Boolean(input.isDefault) || existing.length === 0

    if (shouldBeDefault) {
      await tx
        .update(address)
        .set({ isDefault: false, updatedAt: new Date() })
        .where(eq(address.userId, userId))
    }

    const [created] = await tx
      .insert(address)
      .values({
        userId,
        label: input.label.trim(),
        line1: input.line1.trim(),
        line2: input.line2?.trim() || null,
        area: input.area.trim(),
        landmark: input.landmark?.trim() || null,
        phone,
        isDefault: shouldBeDefault,
      })
      .returning({
        id: address.id,
        userId: address.userId,
        label: address.label,
        line1: address.line1,
        line2: address.line2,
        area: address.area,
        landmark: address.landmark,
        phone: address.phone,
        isDefault: address.isDefault,
      })

    if (!created) {
      throw new Error("Failed to create address")
    }
    return created
  })
}

export async function setDefaultUserAddress(
  userId: string,
  addressId: string
): Promise<boolean> {
  const db = getDb()
  return db.transaction(async (tx) => {
    const [target] = await tx
      .select({ id: address.id })
      .from(address)
      .where(and(eq(address.id, addressId), eq(address.userId, userId)))
      .limit(1)

    if (!target) return false

    await tx
      .update(address)
      .set({ isDefault: false, updatedAt: new Date() })
      .where(eq(address.userId, userId))

    await tx
      .update(address)
      .set({ isDefault: true, updatedAt: new Date() })
      .where(and(eq(address.id, addressId), eq(address.userId, userId)))

    return true
  })
}

export async function deleteUserAddress(
  userId: string,
  addressId: string
): Promise<boolean> {
  const db = getDb()
  const deleted = await db
    .delete(address)
    .where(and(eq(address.id, addressId), eq(address.userId, userId)))
    .returning({ id: address.id })

  return deleted.length > 0
}

export async function listUserOrders(
  userId: string
): Promise<UserOrderSummary[]> {
  const db = getDb()
  return db
    .select({
      id: order.id,
      number: order.number,
      status: order.status,
      fulfilment: order.fulfilment,
      totalKobo: order.totalKobo,
      placedAt: order.placedAt,
      handoverCode: order.handoverCode,
      handoverVerifiedAt: order.handoverVerifiedAt,
    })
    .from(order)
    .where(eq(order.userId, userId))
    .orderBy(desc(order.placedAt))
}

export async function linkGuestOrdersToUser(
  userId: string,
  email: string
): Promise<number> {
  const db = getDb()
  const normalizedEmail = email.trim().toLowerCase()
  if (!normalizedEmail) return 0

  const updated = await db
    .update(order)
    .set({ userId, updatedAt: new Date() })
    .where(
      and(
        isNull(order.userId),
        sql`lower(${order.guestEmail}) = ${normalizedEmail}`
      )
    )
    .returning({ id: order.id })

  return updated.length
}
