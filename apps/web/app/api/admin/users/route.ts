import { NextResponse } from "next/server"
import { z } from "zod"

import {
  listAdminUsers,
  updateUserRoleAdmin,
} from "@workspace/db/admin/operations"

import { requireApiAdmin } from "@/lib/admin-auth"

const patchSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["customer", "staff", "admin"]),
})

export async function GET() {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const users = await listAdminUsers()
  return NextResponse.json({ users })
}

export async function PATCH(req: Request) {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const parsed = patchSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid role update." }, { status: 400 })
  }

  const updated = await updateUserRoleAdmin(
    parsed.data.userId,
    parsed.data.role
  )
  if (!updated) {
    return NextResponse.json({ error: "User not found." }, { status: 404 })
  }
  return NextResponse.json({ user: updated })
}
