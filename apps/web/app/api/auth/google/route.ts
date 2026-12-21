import { NextResponse } from "next/server"

import { sanitizeNextPath } from "@/lib/auth-guards"
import { getServerEnv } from "@/lib/env"
import { resolveAppBaseUrl } from "@/lib/simple-auth"

export async function GET(req: Request) {
  const env = getServerEnv()
  const url = new URL(req.url)
  const next = sanitizeNextPath(url.searchParams.get("next"), "/account")

  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return NextResponse.redirect(
      new URL(
        `/login?error=${encodeURIComponent("Google Sign-In is not configured yet.")}`,
        resolveAppBaseUrl()
      )
    )
  }

  const baseUrl = resolveAppBaseUrl()
  const redirectUri = `${baseUrl}/api/auth/google/callback`
  const state = encodeURIComponent(next)

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth")
  authUrl.searchParams.set("client_id", env.GOOGLE_CLIENT_ID)
  authUrl.searchParams.set("redirect_uri", redirectUri)
  authUrl.searchParams.set("response_type", "code")
  authUrl.searchParams.set("scope", "openid email profile")
  authUrl.searchParams.set("state", state)
  authUrl.searchParams.set("prompt", "select_account")

  return NextResponse.redirect(authUrl)
}
