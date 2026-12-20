import { NextResponse } from "next/server"
import { z } from "zod"

import {
  listOpeningHoursAdmin,
  updateOpeningHourAdmin,
} from "@workspace/db/admin/operations"

import { requireApiAdmin } from "@/lib/admin-auth"

const patchSchema = z.object({
  id: z.string().uuid(),
  opens: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  closes: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  isClosed: z.boolean().optional(),
})

export async function GET() {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const hours = await listOpeningHoursAdmin()
  return NextResponse.json({ hours })
}

export async function PATCH(req: Request) {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const parsed = patchSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid hours data." }, { status: 400 })
  }

  const hour = await updateOpeningHourAdmin(parsed.data)
  if (!hour) {
    return NextResponse.json({ error: "Row not found." }, { status: 404 })
  }
  return NextResponse.json({ hour })
}
