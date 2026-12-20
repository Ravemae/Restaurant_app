import { createHmac, randomUUID, timingSafeEqual } from "node:crypto"
import { desc, eq } from "drizzle-orm"

import { getDb } from "../index"
import { order, orderEvent, payment } from "../schema"
import { canTransitionOrder, type OrderStatus } from "./order-machine"

export type FlutterwaveVersion = "v3" | "v4"

export function koboToNaira(kobo: number): number {
  if (!Number.isInteger(kobo) || kobo < 0) {
    throw new Error("Amount in kobo must be a non-negative integer.")
  }
  return Number((kobo / 100).toFixed(2))
}

export function nairaToKobo(naira: number): number {
  if (!Number.isFinite(naira) || naira < 0) {
    throw new Error("Amount in naira must be a non-negative finite number.")
  }
  return Math.round(naira * 100)
}

function constantTimeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8")
  const bufB = Buffer.from(b, "utf8")
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

export function verifyFlutterwaveWebhookSignature(params: {
  version: FlutterwaveVersion
  secretHash: string
  verifHashHeader?: string | null
  v4SignatureHeader?: string | null
  rawBody: string
}): boolean {
  if (!params.secretHash) return false

  if (params.version === "v3") {
    if (!params.verifHashHeader) return false
    return constantTimeMatch(params.verifHashHeader, params.secretHash)
  }

  if (!params.v4SignatureHeader) return false
  const digestHex = createHmac("sha256", params.secretHash)
    .update(params.rawBody)
    .digest("hex")
  const digestBase64 = createHmac("sha256", params.secretHash)
    .update(params.rawBody)
    .digest("base64")

  return (
    constantTimeMatch(params.v4SignatureHeader, digestHex) ||
    constantTimeMatch(params.v4SignatureHeader, digestBase64)
  )
}

export type VerifiedPaymentOutcome =
  | { outcome: "confirmed"; orderNumber: string }
  | { outcome: "already_succeeded"; orderNumber: string }
  | { outcome: "failed"; orderNumber: string }
  | { outcome: "needs_review"; orderNumber: string; reason: string }
  | { outcome: "unknown_reference" }

export function evaluateVerifiedCharge(params: {
  paymentStatus: string
  orderStatus: OrderStatus
  orderTotalKobo: number
  verifiedStatus: string
  verifiedAmountKobo: number
  verifiedCurrency: string
}):
  | { action: "already_succeeded" }
  | { action: "confirm" }
  | { action: "fail" }
  | { action: "needs_review"; reason: string } {
  if (params.paymentStatus === "succeeded") {
    return { action: "already_succeeded" }
  }

  if (params.verifiedStatus.toLowerCase() !== "successful") {
    return { action: "fail" }
  }

  if (params.verifiedCurrency.toUpperCase() !== "NGN") {
    return {
      action: "needs_review",
      reason: `Unexpected currency ${params.verifiedCurrency}`,
    }
  }

  if (params.verifiedAmountKobo < params.orderTotalKobo) {
    return {
      action: "needs_review",
      reason: `Paid ${params.verifiedAmountKobo} kobo < order total ${params.orderTotalKobo} kobo`,
    }
  }

  if (params.orderStatus === "cancelled" || params.orderStatus === "refunded") {
    return {
      action: "needs_review",
      reason: `Late successful payment received for ${params.orderStatus} order`,
    }
  }

  return { action: "confirm" }
}

export function generatePaymentReference(orderNumber: string): string {
  const suffix = randomUUID().split("-")[0]!.toUpperCase()
  return `${orderNumber}-${suffix}`
}

export async function createPaymentAttempt(params: {
  orderId: string
  orderNumber: string
  amountKobo: number
  idempotencyKey?: string
}) {
  const db = getDb()
  const reference = generatePaymentReference(params.orderNumber)
  const idempotencyKey = params.idempotencyKey ?? `pay-${reference}`

  const [created] = await db
    .insert(payment)
    .values({
      orderId: params.orderId,
      provider: "flutterwave",
      reference,
      amountKobo: params.amountKobo,
      currency: "NGN",
      status: "initiated",
      idempotencyKey,
    })
    .returning({
      id: payment.id,
      reference: payment.reference,
      amountKobo: payment.amountKobo,
      status: payment.status,
    })

  if (!created) {
    throw new Error("Could not initialize payment record.")
  }

  return created
}

export async function getLatestPaymentForOrder(orderId: string) {
  const db = getDb()
  const [row] = await db
    .select({
      id: payment.id,
      reference: payment.reference,
      providerTransactionId: payment.providerTransactionId,
      amountKobo: payment.amountKobo,
      currency: payment.currency,
      status: payment.status,
      paidAt: payment.paidAt,
      createdAt: payment.createdAt,
    })
    .from(payment)
    .where(eq(payment.orderId, orderId))
    .orderBy(desc(payment.createdAt))
    .limit(1)

  return row ?? null
}

export async function applyVerifiedPayment(params: {
  reference: string
  providerTransactionId: string
  verifiedStatus: string
  verifiedAmountKobo: number
  verifiedCurrency: string
  rawEvent: Record<string, unknown>
}): Promise<VerifiedPaymentOutcome> {
  const db = getDb()

  return db.transaction(async (tx) => {
    const [payRow] = await tx
      .select()
      .from(payment)
      .where(eq(payment.reference, params.reference))
      .limit(1)

    if (!payRow) {
      return { outcome: "unknown_reference" }
    }

    const [ordRow] = await tx
      .select({
        id: order.id,
        number: order.number,
        status: order.status,
        totalKobo: order.totalKobo,
      })
      .from(order)
      .where(eq(order.id, payRow.orderId))
      .limit(1)

    if (!ordRow) {
      return { outcome: "unknown_reference" }
    }

    const decision = evaluateVerifiedCharge({
      paymentStatus: payRow.status,
      orderStatus: ordRow.status as OrderStatus,
      orderTotalKobo: ordRow.totalKobo,
      verifiedStatus: params.verifiedStatus,
      verifiedAmountKobo: params.verifiedAmountKobo,
      verifiedCurrency: params.verifiedCurrency,
    })

    if (decision.action === "already_succeeded") {
      return { outcome: "already_succeeded", orderNumber: ordRow.number }
    }

    const now = new Date()

    if (decision.action === "fail") {
      await tx
        .update(payment)
        .set({
          status: "failed",
          providerTransactionId: params.providerTransactionId,
          rawEvent: params.rawEvent,
          updatedAt: now,
        })
        .where(eq(payment.id, payRow.id))

      return { outcome: "failed", orderNumber: ordRow.number }
    }

    if (decision.action === "needs_review") {
      await tx
        .update(payment)
        .set({
          status: "needs_review",
          providerTransactionId: params.providerTransactionId,
          rawEvent: params.rawEvent,
          updatedAt: now,
        })
        .where(eq(payment.id, payRow.id))

      await tx.insert(orderEvent).values({
        orderId: ordRow.id,
        fromStatus: ordRow.status as OrderStatus,
        toStatus: ordRow.status as OrderStatus,
        actorId: null,
        reason: `Payment ${payRow.reference} flagged: ${decision.reason}`,
      })

      return {
        outcome: "needs_review",
        orderNumber: ordRow.number,
        reason: decision.reason,
      }
    }

    await tx
      .update(payment)
      .set({
        status: "succeeded",
        providerTransactionId: params.providerTransactionId,
        rawEvent: params.rawEvent,
        paidAt: now,
        updatedAt: now,
      })
      .where(eq(payment.id, payRow.id))

    const currentOrderStatus = ordRow.status as OrderStatus
    if (canTransitionOrder(currentOrderStatus, "confirmed")) {
      await tx
        .update(order)
        .set({ status: "confirmed", updatedAt: now })
        .where(eq(order.id, ordRow.id))

      await tx.insert(orderEvent).values({
        orderId: ordRow.id,
        fromStatus: currentOrderStatus,
        toStatus: "confirmed",
        actorId: null,
        reason: `Flutterwave payment ${payRow.reference} verified`,
      })
    }

    return { outcome: "confirmed", orderNumber: ordRow.number }
  })
}

export async function recordAdminRefund(params: {
  orderId: string
  paymentId: string
  amountKobo: number
  isFullRefund: boolean
  reason: string
  actorId: string
  rawEvent: Record<string, unknown>
}) {
  const db = getDb()
  const now = new Date()

  return db.transaction(async (tx) => {
    const [ordRow] = await tx
      .select({ id: order.id, status: order.status })
      .from(order)
      .where(eq(order.id, params.orderId))
      .limit(1)

    if (!ordRow) {
      throw new Error("Order not found.")
    }

    if (params.isFullRefund) {
      await tx
        .update(payment)
        .set({
          status: "refunded",
          rawEvent: params.rawEvent,
          updatedAt: now,
        })
        .where(eq(payment.id, params.paymentId))
    }

    const fromStatus = ordRow.status as OrderStatus
    const nextStatus: OrderStatus =
      params.isFullRefund && canTransitionOrder(fromStatus, "refunded")
        ? "refunded"
        : fromStatus

    if (nextStatus !== fromStatus) {
      await tx
        .update(order)
        .set({ status: nextStatus, updatedAt: now })
        .where(eq(order.id, ordRow.id))
    }

    await tx.insert(orderEvent).values({
      orderId: ordRow.id,
      fromStatus,
      toStatus: nextStatus,
      actorId: params.actorId,
      reason: `Refund (${params.amountKobo} kobo): ${params.reason}`,
    })

    return { orderStatus: nextStatus }
  })
}
