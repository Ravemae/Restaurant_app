import { toNextJsHandler } from "better-auth/next-js"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

const handler = toNextJsHandler(auth)

export const GET = handler.GET

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const limit = checkRateLimit({
    key: `auth:${ip}`,
    limit: 30,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    )
  }

  return handler.POST(req)
}
