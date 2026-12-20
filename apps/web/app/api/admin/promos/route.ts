import { NextResponse } from "next/server"
import { z } from "zod"

import {
  createPromoCodeAdmin,
  listAdminPromoCodes,
  togglePromoCodeAdmin,
} from "@workspace/db/admin/operations"

import { requireApiAdmin } from "@/lib/admin-auth"

const createSchema = z.object({
  code: z.string().trim().min(3).max(32),
  type: z.enum(["percent", "fixed"]),
  value: z.number().int().min(1).max(10_000_000),
  minOrderKobo: z.number().int().min(0).default(0),
  maxUses: z.number().int().positive().nullable().optional(),
})

const patchSchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean(),
})

export async function GET() {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const promos = await listAdminPromoCodes()
  return NextResponse.json({ promos })
}

export async function POST(req: Request) {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const parsed = createSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid promo code." },
      { status: 400 }
    )
  }

  try {
    const promo = await createPromoCodeAdmin(parsed.data)
    return NextResponse.json({ promo }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create promo." },
      { status: 400 }
    )
  }
}

export async function PATCH(req: Request) {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const parsed = patchSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid promo update." }, { status: 400 })
  }

  const promo = await togglePromoCodeAdmin(parsed.data.id, parsed.data.isActive)
  if (!promo) {
    return NextResponse.json({ error: "Promo not found." }, { status: 404 })
  }
  return NextResponse.json({ promo })
}
