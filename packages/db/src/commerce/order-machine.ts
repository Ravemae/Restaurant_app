import { eq } from "drizzle-orm"

import type { Database } from "../index"
import { order, orderEvent } from "../schema/index"

export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "picked_up"
  | "cancelled"
  | "refunded"

const LEGAL_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending_payment: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["out_for_delivery", "picked_up"],
  out_for_delivery: ["delivered"],
  delivered: ["refunded"],
  picked_up: ["refunded"],
  cancelled: [],
  refunded: [],
}

export function canTransitionOrder(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  return LEGAL_TRANSITIONS[from].includes(to)
}

export async function transitionOrder(params: {
  db: Database
  orderId: string
  toStatus: OrderStatus
  actorId?: string | null
  reason?: string
}) {
  const { db, orderId, toStatus, actorId = null, reason } = params

  return db.transaction(async (tx) => {
    const [current] = await tx
      .select({ id: order.id, status: order.status })
      .from(order)
      .where(eq(order.id, orderId))
      .limit(1)

    if (!current) {
      throw new Error(`Order ${orderId} not found`)
    }

    const fromStatus = current.status as OrderStatus
    if (!canTransitionOrder(fromStatus, toStatus)) {
      throw new Error(
        `Illegal order status transition from ${fromStatus} to ${toStatus}`
      )
    }

    const [updated] = await tx
      .update(order)
      .set({ status: toStatus, updatedAt: new Date() })
      .where(eq(order.id, orderId))
      .returning()

    await tx.insert(orderEvent).values({
      orderId,
      fromStatus,
      toStatus,
      actorId,
      reason: reason ?? null,
    })

    return updated
  })
}
