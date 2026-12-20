import { NextResponse } from "next/server"
import { z } from "zod"

import {
  listAdminDeliveryZones,
  updateDeliveryZoneAdmin,
} from "@workspace/db/admin/operations"

import { requireApiAdmin } from "@/lib/admin-auth"

const patchSchema = z.object({
  id: z.string().uuid(),
  feeKobo: z.number().int().min(0).max(5_000_000).optional(),
  minOrderKobo: z.number().int().min(0).max(10_000_000).optional(),
  etaMinutes: z.number().int().min(5).max(240).optional(),
  isActive: z.boolean().optional(),
})

export async function GET() {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const zones = await listAdminDeliveryZones()
  return NextResponse.json({ zones })
}

export async function PATCH(req: Request) {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const parsed = patchSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid zone data." }, { status: 400 })
  }

  const zone = await updateDeliveryZoneAdmin(parsed.data)
  if (!zone) {
    return NextResponse.json({ error: "Zone not found." }, { status: 404 })
  }
  return NextResponse.json({ zone })
}
