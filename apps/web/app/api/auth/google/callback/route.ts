import { NextResponse } from "next/server"

import { linkGuestOrdersToUser } from "@workspace/db/auth/accounts"

import { sanitizeNextPath } from "@/lib/auth-guards"
import { getServerEnv } from "@/lib/env"
import {
  createDbSession,
  findOrCreateGoogleUser,
  resolveAppBaseUrl,
} from "@/lib/simple-auth"

export async function GET(req: Request) {
  const env = getServerEnv()
  const url = new URL(req.url)
  const code = url.searchParams.get("code")
  const rawState = url.searchParams.get("state")
  const nextPath = sanitizeNextPath(
    rawState ? decodeURIComponent(rawState) : "/account",
    "/account"
  )
  const baseUrl = resolveAppBaseUrl()

  if (!code || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return NextResponse.redirect(
      new URL("/login?error=Google+sign-in+failed", baseUrl)
    )
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${baseUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    })

    const tokenJson = (await tokenRes.json()) as { access_token?: string }
    if (!tokenRes.ok || !tokenJson.access_token) {
      return NextResponse.redirect(
        new URL("/login?error=Google+token+exchange+failed", baseUrl)
      )
    }

    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    )
    const profile = (await profileRes.json()) as {
      id?: string
      email?: string
      name?: string
      picture?: string
    }

    if (!profileRes.ok || !profile.id || !profile.email) {
      return NextResponse.redirect(
        new URL("/login?error=Could+not+read+Google+profile", baseUrl)
      )
    }

    const userRow = await findOrCreateGoogleUser({
      googleId: profile.id,
      email: profile.email,
      name: profile.name ?? profile.email.split("@")[0] ?? "Customer",
      picture: profile.picture,
    })

    await linkGuestOrdersToUser(userRow.id, profile.email).catch(() => {})
    await createDbSession(userRow.id)

    return NextResponse.redirect(new URL(nextPath, baseUrl))
  } catch {
    return NextResponse.redirect(
      new URL("/login?error=Google+sign-in+failed", baseUrl)
    )
  }
}
