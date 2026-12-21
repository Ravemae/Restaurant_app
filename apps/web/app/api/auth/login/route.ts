import { and, eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"

import { getDb } from "@workspace/db"
import { account, user } from "@workspace/db/schema"

import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import { createDbSession, verifyPassword } from "@/lib/simple-auth"

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email."),
  password: z.string().min(1, "Please enter your password.").max(128),
})

export async function POST(req: Request) {
  const limit = checkRateLimit({
    key: `auth-login:${getClientIp(req)}`,
    limit: 30,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429 }
    )
  }

  try {
    const parsed = loginSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 400 }
      )
    }

    const email = parsed.data.email.toLowerCase()
    const db = getDb()

    const [userRow] = await db
      .select({ id: user.id, role: user.role })
      .from(user)
      .where(eq(user.email, email))
      .limit(1)

    if (!userRow) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      )
    }

    const [credAcc] = await db
      .select({ password: account.password })
      .from(account)
      .where(
        and(eq(account.userId, userRow.id), eq(account.providerId, "credential"))
      )
      .limit(1)

    if (!credAcc?.password) {
      return NextResponse.json(
        {
          error:
            "This account uses Google Sign-In. Please click Continue with Google.",
        },
        { status: 401 }
      )
    }

    const ok = await verifyPassword(parsed.data.password, credAcc.password)
    if (!ok) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      )
    }

    await createDbSession(userRow.id)
    return NextResponse.json({ ok: true, role: userRow.role })
  } catch {
    return NextResponse.json(
      { error: "Could not sign in. Please try again." },
      { status: 400 }
    )
  }
}
