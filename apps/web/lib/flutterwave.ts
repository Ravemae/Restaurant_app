import { koboToNaira, nairaToKobo } from "@workspace/db/commerce/payments"

import { getServerEnv } from "./env"

const FLW_V3_BASE = "https://api.flutterwave.com/v3"

function getSecretKey(): string {
  const { FLW_SECRET_KEY } = getServerEnv()
  if (!FLW_SECRET_KEY) {
    throw new Error("FLW_SECRET_KEY is not configured.")
  }
  return FLW_SECRET_KEY
}

export function isFlutterwaveConfigured(): boolean {
  const { FLW_SECRET_KEY } = getServerEnv()
  return Boolean(FLW_SECRET_KEY)
}

export interface FlutterwaveVerifiedTx {
  id: number
  tx_ref: string
  amount: number
  currency: string
  status: string
  raw: Record<string, unknown>
}

export async function createFlutterwavePaymentLink(params: {
  txRef: string
  amountKobo: number
  email: string
  name: string
  phone: string
  redirectUrl: string
  orderId: string
}): Promise<{ paymentUrl: string }> {
  const secretKey = getSecretKey()

  const res = await fetch(`${FLW_V3_BASE}/payments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tx_ref: params.txRef,
      amount: koboToNaira(params.amountKobo),
      currency: "NGN",
      redirect_url: params.redirectUrl,
      payment_options: "card,banktransfer,ussd",
      customer: {
        email: params.email,
        phonenumber: params.phone,
        name: params.name,
      },
      meta: {
        orderId: params.orderId,
      },
    }),
  })

  const json = (await res.json()) as {
    status?: string
    message?: string
    data?: { link?: string }
  }

  if (!res.ok || json.status !== "success" || !json.data?.link) {
    throw new Error(json.message ?? "Could not initialize Flutterwave payment.")
  }

  return { paymentUrl: json.data.link }
}

export async function verifyFlutterwaveTransaction(
  transactionId: string | number
): Promise<FlutterwaveVerifiedTx> {
  const secretKey = getSecretKey()
  const res = await fetch(
    `${FLW_V3_BASE}/transactions/${encodeURIComponent(String(transactionId))}/verify`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      cache: "no-store",
    }
  )

  const json = (await res.json()) as {
    status?: string
    message?: string
    data?: {
      id?: number
      tx_ref?: string
      amount?: number
      currency?: string
      status?: string
    }
  }

  if (!res.ok || json.status !== "success" || !json.data?.tx_ref) {
    throw new Error(
      json.message ?? "Could not verify Flutterwave transaction."
    )
  }

  return {
    id: Number(json.data.id ?? transactionId),
    tx_ref: json.data.tx_ref,
    amount: Number(json.data.amount ?? 0),
    currency: json.data.currency ?? "",
    status: json.data.status ?? "failed",
    raw: json as unknown as Record<string, unknown>,
  }
}

export async function verifyFlutterwaveByReference(
  txRef: string
): Promise<FlutterwaveVerifiedTx> {
  const secretKey = getSecretKey()
  const res = await fetch(
    `${FLW_V3_BASE}/transactions/verify_by_reference?tx_ref=${encodeURIComponent(txRef)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      cache: "no-store",
    }
  )

  const json = (await res.json()) as {
    status?: string
    message?: string
    data?: {
      id?: number
      tx_ref?: string
      amount?: number
      currency?: string
      status?: string
    }
  }

  if (!res.ok || json.status !== "success" || !json.data?.tx_ref) {
    throw new Error(
      json.message ?? "Could not verify Flutterwave transaction by reference."
    )
  }

  return {
    id: Number(json.data.id ?? 0),
    tx_ref: json.data.tx_ref,
    amount: Number(json.data.amount ?? 0),
    currency: json.data.currency ?? "",
    status: json.data.status ?? "failed",
    raw: json as unknown as Record<string, unknown>,
  }
}

export async function refundFlutterwaveTransaction(params: {
  transactionId: string
  amountKobo: number
  comments: string
}): Promise<Record<string, unknown>> {
  const secretKey = getSecretKey()
  const res = await fetch(
    `${FLW_V3_BASE}/transactions/${encodeURIComponent(params.transactionId)}/refund`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: koboToNaira(params.amountKobo),
        comments: params.comments,
      }),
    }
  )

  const json = (await res.json()) as Record<string, unknown> & {
    status?: string
    message?: string
  }

  if (!res.ok || json.status !== "success") {
    throw new Error(json.message ?? "Could not issue Flutterwave refund.")
  }

  return json
}

export { koboToNaira, nairaToKobo }
