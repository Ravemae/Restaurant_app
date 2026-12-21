import { NextResponse } from "next/server"
import { z } from "zod"

import {
  canUserAccessOrder,
  getUserProfile,
} from "@workspace/db/auth/accounts"
import { getOrderByNumber } from "@workspace/db/commerce/orders"
import { createPaymentAttempt } from "@workspace/db/commerce/payments"

import { getCurrentSession } from "@/lib/auth-guards"
import {
  createFlutterwavePaymentLink,
  isFlutterwaveConfigured,
} from "@/lib/flutterwave"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import { resolveAppBaseUrl } from "@/lib/simple-auth"

const initiateSchema = z.object({
  orderNumber: z.string().trim().min(4).max(40),
  token: z.string().trim().optional(),
})

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const limit = checkRateLimit({
    key: `payment-init:${ip}`,
    limit: 20,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many payment attempts. Please wait a minute." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    )
  }

  const session = await getCurrentSession()
  if (!session?.user) {
    return NextResponse.json(
      { error: "Please sign in to complete payment." },
      { status: 401 }
    )
  }

  try {
    const body = await req.json()
    const parsed = initiateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order reference." },
        { status: 400 }
      )
    }

    const order = await getOrderByNumber(parsed.data.orderNumber)
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 })
    }

    const profile = await getUserProfile(session.user.id)
    const hasSession = canUserAccessOrder({
      orderUserId: order.userId,
      sessionUserId: session.user.id,
      sessionRole: profile?.role ?? null,
    })

    if (!hasSession) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 })
    }

    if (order.status !== "pending_payment") {
      return NextResponse.json(
        { error: `Order is already ${order.status.replaceAll("_", " ")}.` },
        { status: 400 }
      )
    }

    if (!isFlutterwaveConfigured()) {
      return NextResponse.json(
        {
          error:
            "Payment gateway is not configured yet. Please contact the restaurant.",
        },
        { status: 503 }
      )
    }

    const attempt = await createPaymentAttempt({
      orderId: order.id,
      orderNumber: order.number,
      amountKobo: order.totalKobo,
    })

    const baseUrl = resolveAppBaseUrl()
    const redirectUrl = parsed.data.token
      ? `${baseUrl}/order/${order.number}?token=${encodeURIComponent(parsed.data.token)}`
      : `${baseUrl}/order/${order.number}`

    const { paymentUrl } = await createFlutterwavePaymentLink({
      txRef: attempt.reference,
      amountKobo: order.totalKobo,
      email: order.guestEmail,
      name: order.guestName,
      phone: order.guestPhone,
      redirectUrl,
      orderId: order.id,
    })

    return NextResponse.json({
      paymentUrl,
      reference: attempt.reference,
    })
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not start payment. Please try again.",
      },
      { status: 400 }
    )
  }
}
