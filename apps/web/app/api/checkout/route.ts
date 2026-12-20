import { NextResponse } from "next/server"
import { z } from "zod"

import { signOrderAccessToken } from "@workspace/db/auth/order-token"
import { createOrderFromCheckout } from "@workspace/db/commerce/orders"
import { getCurrentSession } from "@/lib/auth-guards"
import { getAuthSecret } from "@/lib/env"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

function normalizeNigerianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "")
  if (digits.startsWith("234") && digits.length === 13) {
    return `+${digits}`
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return `+234${digits.slice(1)}`
  }
  if (digits.length === 10 && /^[789]/.test(digits)) {
    return `+234${digits}`
  }
  return null
}

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        menuItemId: z.string().uuid(),
        optionIds: z.array(z.string().uuid()).default([]),
        quantity: z.number().int().min(1).max(50),
        note: z.string().max(240).optional(),
      })
    )
    .min(1, "Your cart is empty.")
    .max(50),
  fulfilment: z.enum(["pickup", "delivery", "dine_in"]),
  tableLabel: z.string().max(40).nullable().optional(),
  deliveryZoneId: z.string().uuid().nullable().optional(),
  address: z
    .object({
      line1: z.string().min(3).max(160),
      area: z.string().min(2).max(80),
      landmark: z.string().max(120).optional(),
    })
    .nullable()
    .optional(),
  guestName: z.string().trim().min(2, "Please enter your name.").max(100),
  guestEmail: z.string().trim().email("Please enter a valid email."),
  guestPhone: z.string().trim().min(10, "Please enter a valid phone number."),
  promoCode: z.string().max(40).nullable().optional(),
  note: z.string().max(300).nullable().optional(),
  ageConfirmed: z.boolean().optional(),
})

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const limit = checkRateLimit({
    key: `checkout:${ip}`,
    limit: 20,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please wait a minute." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    )
  }

  try {
    const body = await req.json()
    const parsed = checkoutSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Please check your details.",
        },
        { status: 400 }
      )
    }

    const phone = normalizeNigerianPhone(parsed.data.guestPhone)
    if (!phone) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid Nigerian phone number (e.g. 0803 000 0000).",
        },
        { status: 400 }
      )
    }

    if (parsed.data.fulfilment === "delivery" && !parsed.data.address) {
      return NextResponse.json(
        { error: "Please enter a delivery address." },
        { status: 400 }
      )
    }

    const session = await getCurrentSession()
    const created = await createOrderFromCheckout({
      inputLines: parsed.data.items,
      fulfilment: parsed.data.fulfilment,
      tableLabel: parsed.data.tableLabel,
      deliveryZoneId: parsed.data.deliveryZoneId,
      addressSnapshot: parsed.data.address ?? null,
      guestName: parsed.data.guestName,
      guestEmail: parsed.data.guestEmail,
      guestPhone: phone,
      promoCodeStr: parsed.data.promoCode,
      note: parsed.data.note,
      ageConfirmed: parsed.data.ageConfirmed,
      userId: session?.user?.id ?? null,
    })

    const orderUrl = session?.user
      ? `/order/${created.orderNumber}`
      : `/order/${created.orderNumber}?token=${encodeURIComponent(
          signOrderAccessToken(
            created.orderNumber,
            parsed.data.guestEmail,
            getAuthSecret()
          )
        )}`

    return NextResponse.json({ ...created, orderUrl }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not place order. Please try again.",
      },
      { status: 400 }
    )
  }
}
