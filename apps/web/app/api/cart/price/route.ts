import { NextResponse } from "next/server"
import { z } from "zod"

import { priceCartFromDb } from "@workspace/db/commerce/orders"

const priceRequestSchema = z.object({
  items: z
    .array(
      z.object({
        menuItemId: z.string().uuid(),
        optionIds: z.array(z.string().uuid()).default([]),
        quantity: z.number().int().min(1).max(50),
        note: z.string().max(240).optional(),
      })
    )
    .max(50),
  fulfilment: z.enum(["pickup", "delivery", "dine_in"]).default("pickup"),
  deliveryZoneId: z.string().uuid().nullable().optional(),
  promoCode: z.string().max(40).nullable().optional(),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = priceRequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid cart payload", issues: parsed.error.issues },
        { status: 400 }
      )
    }

    const result = await priceCartFromDb({
      inputLines: parsed.data.items,
      fulfilment: parsed.data.fulfilment,
      deliveryZoneId: parsed.data.deliveryZoneId ?? null,
      promoCodeStr: parsed.data.promoCode ?? null,
    })

    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not price cart right now.",
      },
      { status: 500 }
    )
  }
}
