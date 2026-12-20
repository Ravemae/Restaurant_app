import { NextResponse } from "next/server"
import { z } from "zod"

import {
  getStoreOperationalSettings,
  setStoreOperationalSettings,
} from "@workspace/db/admin/operations"

import { requireApiStaffOrAdmin } from "@/lib/admin-auth"

const patchSchema = z.object({
  acceptingOrders: z.boolean().optional(),
  busyMode: z.boolean().optional(),
  busyBufferMinutes: z.number().int().min(0).max(90).optional(),
})

export async function GET() {
  const authCtx = await requireApiStaffOrAdmin()
  if (!authCtx.ok) return authCtx.response

  const settings = await getStoreOperationalSettings()
  return NextResponse.json(settings)
}

export async function PATCH(req: Request) {
  const authCtx = await requireApiStaffOrAdmin()
  if (!authCtx.ok) return authCtx.response

  const parsed = patchSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings." }, { status: 400 })
  }

  const updated = await setStoreOperationalSettings(parsed.data)
  return NextResponse.json(updated)
}
