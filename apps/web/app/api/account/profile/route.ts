import { NextResponse } from "next/server"
import { z } from "zod"

import { updateUserProfile } from "@workspace/db/auth/accounts"

import { getCurrentSession } from "@/lib/auth-guards"

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  phone: z.string().trim().max(24).nullable().optional(),
})

export async function PATCH(req: Request) {
  const session = await getCurrentSession()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = updateProfileSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
        { status: 400 }
      )
    }

    const updated = await updateUserProfile(session.user.id, parsed.data)
    if (!updated) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 })
    }

    return NextResponse.json({ profile: updated })
  } catch {
    return NextResponse.json(
      { error: "Could not update profile." },
      { status: 400 }
    )
  }
}
