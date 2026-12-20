import { NextResponse } from "next/server"
import { z } from "zod"

import { getUserProfile } from "@workspace/db/auth/accounts"
import {
  getLatestPaymentForOrder,
  recordAdminRefund,
} from "@workspace/db/commerce/payments"

import { getCurrentSession } from "@/lib/auth-guards"
import { refundFlutterwaveTransaction } from "@/lib/flutterwave"

const paramsSchema = z.object({ id: z.string().uuid() })
const refundBodySchema = z.object({
  reason: z.string().trim().min(3, "Refund reason is required.").max(300),
  amountKobo: z.number().int().positive().optional(),
})

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const profile = await getUserProfile(session.user.id)
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Admin role required." }, { status: 403 })
  }

  const parsedParams = paramsSchema.safeParse(await context.params)
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 })
  }

  const body = await req.json()
  const parsedBody = refundBodySchema.safeParse(body)
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: parsedBody.error.issues[0]?.message ?? "Invalid refund request." },
      { status: 400 }
    )
  }

  const latest = await getLatestPaymentForOrder(parsedParams.data.id)
  if (
    !latest ||
    latest.status !== "succeeded" ||
    !latest.providerTransactionId
  ) {
    return NextResponse.json(
      { error: "No settled Flutterwave transaction found to refund." },
      { status: 400 }
    )
  }

  const amountKobo = parsedBody.data.amountKobo ?? latest.amountKobo
  if (amountKobo > latest.amountKobo) {
    return NextResponse.json(
      { error: "Refund amount exceeds paid total." },
      { status: 400 }
    )
  }

  try {
    const rawRefund = await refundFlutterwaveTransaction({
      transactionId: latest.providerTransactionId,
      amountKobo,
      comments: parsedBody.data.reason,
    })

    const recorded = await recordAdminRefund({
      orderId: parsedParams.data.id,
      paymentId: latest.id,
      amountKobo,
      isFullRefund: amountKobo === latest.amountKobo,
      reason: parsedBody.data.reason,
      actorId: session.user.id,
      rawEvent: rawRefund,
    })

    return NextResponse.json({ ok: true, ...recorded })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Refund failed." },
      { status: 502 }
    )
  }
}
