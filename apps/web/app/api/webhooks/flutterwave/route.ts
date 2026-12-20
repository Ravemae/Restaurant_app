import { NextResponse } from "next/server"
import { z } from "zod"

import {
  applyVerifiedPayment,
  nairaToKobo,
  verifyFlutterwaveWebhookSignature,
} from "@workspace/db/commerce/payments"

import { getServerEnv } from "@/lib/env"
import {
  verifyFlutterwaveByReference,
  verifyFlutterwaveTransaction,
} from "@/lib/flutterwave"
import { sendOrderConfirmedNotification } from "@/lib/notifications"

const webhookPayloadSchema = z.object({
  event: z.string(),
  data: z
    .object({
      id: z.union([z.number(), z.string()]).optional(),
      tx_ref: z.string().optional(),
    })
    .optional(),
})

export async function POST(req: Request) {
  const rawBody = await req.text()
  const env = getServerEnv()

  const valid = verifyFlutterwaveWebhookSignature({
    version: env.FLW_API_VERSION,
    secretHash: env.FLW_SECRET_HASH ?? "",
    verifHashHeader: req.headers.get("verif-hash"),
    v4SignatureHeader: req.headers.get("flutterwave-signature"),
    rawBody,
  })

  if (!valid) {
    console.warn("[flutterwave-webhook] rejected")
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let parsedBody: z.infer<typeof webhookPayloadSchema>
  try {
    const json: unknown = JSON.parse(rawBody)
    const parsed = webhookPayloadSchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json({ received: true, ignored: true })
    }
    parsedBody = parsed.data
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  if (parsedBody.event !== "charge.completed") {
    return NextResponse.json({ received: true, ignored: true })
  }

  const txId = parsedBody.data?.id
  const txRef = parsedBody.data?.tx_ref
  if (!txId && !txRef) {
    return NextResponse.json({ received: true, ignored: true })
  }

  try {
    const verified = txId
      ? await verifyFlutterwaveTransaction(txId)
      : await verifyFlutterwaveByReference(txRef!)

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

    return NextResponse.json({ received: true, outcome: result.outcome })
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Webhook verification failed.",
      },
      { status: 502 }
    )
  }
}
