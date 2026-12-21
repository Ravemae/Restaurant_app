import { NextResponse } from "next/server"
import { z } from "zod"

import {
  applyVerifiedPayment,
  getLatestPaymentForOrder,
  nairaToKobo,
} from "@workspace/db/commerce/payments"

import { requireApiStaffOrAdmin } from "@/lib/admin-auth"
import { verifyFlutterwaveByReference } from "@/lib/flutterwave"
import { sendOrderConfirmedNotification } from "@/lib/notifications"

const paramsSchema = z.object({ id: z.string().uuid() })

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authCtx = await requireApiStaffOrAdmin()
  if (!authCtx.ok) return authCtx.response

  const parsed = paramsSchema.safeParse(await context.params)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 })
  }

  const latest = await getLatestPaymentForOrder(parsed.data.id)
  if (!latest) {
    return NextResponse.json(
      { error: "No payment attempt found for this order." },
      { status: 404 }
    )
  }

  try {
    const verified = await verifyFlutterwaveByReference(latest.reference)
    const result = await applyVerifiedPayment({
      reference: verified.tx_ref,
      providerTransactionId: String(verified.id),
      verifiedStatus: verified.status,
      verifiedAmountKobo: nairaToKobo(verified.amount),
      verifiedCurrency: verified.currency,
      rawEvent: verified.raw,
    })
    if (result.outcome === "confirmed") {
      void sendOrderConfirmedNotification(result.orderNumber).catch(() => {})
    }
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Reconciliation failed.",
      },
      { status: 502 }
    )
  }
}
