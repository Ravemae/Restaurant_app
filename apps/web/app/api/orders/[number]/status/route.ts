import { NextResponse } from "next/server"

import {
  canUserAccessOrder,
  getUserProfile,
} from "@workspace/db/auth/accounts"
import { verifyOrderAccessToken } from "@workspace/db/auth/order-token"
import { getOrderByNumber } from "@workspace/db/commerce/orders"
import {
  applyVerifiedPayment,
  getLatestPaymentForOrder,
  nairaToKobo,
} from "@workspace/db/commerce/payments"

import { getCurrentSession } from "@/lib/auth-guards"
import { getAuthSecret } from "@/lib/env"
import {
  isFlutterwaveConfigured,
  verifyFlutterwaveByReference,
  verifyFlutterwaveTransaction,
} from "@/lib/flutterwave"
import { sendOrderConfirmedNotification } from "@/lib/notifications"

export async function GET(
  req: Request,
  context: { params: Promise<{ number: string }> }
) {
  const { number } = await context.params
  const url = new URL(req.url)
  const token = url.searchParams.get("token")
  const txIdParam = url.searchParams.get("transaction_id")
  const txRefParam = url.searchParams.get("tx_ref")

  const [order, session] = await Promise.all([
    getOrderByNumber(number),
    getCurrentSession(),
  ])
  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const profile = session?.user
    ? await getUserProfile(session.user.id)
    : null
  const hasSession = canUserAccessOrder({
    orderUserId: order.userId,
    sessionUserId: session?.user?.id ?? null,
    sessionRole: profile?.role ?? null,
  })
  const hasToken =
    !hasSession && token
      ? verifyOrderAccessToken(
          order.number,
          order.guestEmail,
          token,
          getAuthSecret()
        )
      : false

  if (!hasSession && !hasToken) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  let currentStatus = order.status
  let updatedAt = order.updatedAt

  // Fallback server-side verification when webhook cannot reach localhost or is delayed.
  // Never trusts query ?status=; always verifies directly against Flutterwave's API.
  if (currentStatus === "pending_payment" && isFlutterwaveConfigured()) {
    try {
      const latest = await getLatestPaymentForOrder(order.id)
      const refToCheck = txRefParam ?? latest?.reference ?? ""
      if (txIdParam || refToCheck) {
        const verified = txIdParam
          ? await verifyFlutterwaveTransaction(txIdParam)
          : await verifyFlutterwaveByReference(refToCheck)

        if (verified.tx_ref) {
          const result = await applyVerifiedPayment({
            reference: verified.tx_ref,
            providerTransactionId: String(verified.id),
            verifiedStatus: verified.status,
            verifiedAmountKobo: nairaToKobo(verified.amount),
            verifiedCurrency: verified.currency,
            rawEvent: verified.raw,
          })
          if (result.outcome === "confirmed") {
            currentStatus = "confirmed"
            updatedAt = new Date()
            void sendOrderConfirmedNotification(result.orderNumber).catch(
              () => {}
            )
          }
        }
      }
    } catch {
      // Keep pending_payment if gateway verification fails or is still settling
    }
  }

  return NextResponse.json({
    number: order.number,
    status: currentStatus,
    updatedAt,
  })
}
