import { NextResponse } from "next/server"
import { z } from "zod"

import {
  deleteUserAddress,
  setDefaultUserAddress,
} from "@workspace/db/auth/accounts"

import { getCurrentSession } from "@/lib/auth-guards"

const paramsSchema = z.object({
  id: z.string().uuid(),
})

export async function PATCH(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const parsed = paramsSchema.safeParse(await context.params)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid address ID." }, { status: 400 })
  }

  const ok = await setDefaultUserAddress(session.user.id, parsed.data.id)
  if (!ok) {
    return NextResponse.json({ error: "Address not found." }, { status: 404 })
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const parsed = paramsSchema.safeParse(await context.params)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid address ID." }, { status: 400 })
  }

  const ok = await deleteUserAddress(session.user.id, parsed.data.id)
  if (!ok) {
    return NextResponse.json({ error: "Address not found." }, { status: 404 })
  }

  return NextResponse.json({ ok: true })
}
