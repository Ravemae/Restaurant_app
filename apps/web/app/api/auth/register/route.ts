import { randomUUID } from "node:crypto"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"

import { getDb } from "@workspace/db"
import { linkGuestOrdersToUser } from "@workspace/db/auth/accounts"
import { account, user } from "@workspace/db/schema"

import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import { createDbSession, hashPassword } from "@/lib/simple-auth"

const registerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(100),
  email: z.string().trim().email("Please enter a valid email."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
})

export async function POST(req: Request) {
  const limit = checkRateLimit({
    key: `auth-register:${getClientIp(req)}`,
    limit: 20,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429 }
    )
  }

  try {
    const parsed = registerSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid details." },
        { status: 400 }
      )
    }

    const email = parsed.data.email.toLowerCase()
    const db = getDb()

    const [existing] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, email))
      .limit(1)

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      )
    }

    const userId = randomUUID()
    const passwordHash = await hashPassword(parsed.data.password)

    await db.insert(user).values({
      id: userId,
      name: parsed.data.name,
      email,
      emailVerified: false,
      role: "customer",
    })

    await db.insert(account).values({
      id: randomUUID(),
      accountId: email,
      providerId: "credential",
      userId,
      password: passwordHash,
    })

    await linkGuestOrdersToUser(userId, email).catch(() => {})
    await createDbSession(userId)

    return NextResponse.json({ ok: true, userId }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Could not create your account. Please try again." },
      { status: 400 }
    )
  }
}
