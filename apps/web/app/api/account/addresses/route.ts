import { NextResponse } from "next/server"
import { z } from "zod"

import {
  createUserAddress,
  listUserAddresses,
} from "@workspace/db/auth/accounts"

import { getCurrentSession } from "@/lib/auth-guards"

const createAddressSchema = z.object({
  label: z.string().trim().min(2, "Label is required (e.g. Home).").max(40),
  line1: z.string().trim().min(3, "Street address is required.").max(160),
  line2: z.string().trim().max(120).nullable().optional(),
  area: z.string().trim().min(2, "Area is required.").max(80),
  landmark: z.string().trim().max(120).nullable().optional(),
  phone: z.string().trim().min(10, "Enter a valid phone number.").max(24),
  isDefault: z.boolean().optional(),
})

export async function GET() {
  const session = await getCurrentSession()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const addresses = await listUserAddresses(session.user.id)
  return NextResponse.json({ addresses })
}

export async function POST(req: Request) {
  const session = await getCurrentSession()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = createAddressSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid address." },
        { status: 400 }
      )
    }

    const address = await createUserAddress(session.user.id, parsed.data)
    return NextResponse.json({ address }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Could not save address." },
      { status: 400 }
    )
  }
}
