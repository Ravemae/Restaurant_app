import { headers } from "next/headers"
import { redirect } from "next/navigation"

import type { UserRole } from "@workspace/db/auth/accounts"
import { getUserProfile } from "@workspace/db/auth/accounts"

import { auth } from "./auth"

export function sanitizeNextPath(
  nextParam: string | null | undefined,
  fallback = "/account"
): string {
  if (!nextParam || typeof nextParam !== "string") return fallback
  const trimmed = nextParam.trim()
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback
  if (trimmed.includes("\\") || trimmed.includes("\0")) return fallback
  return trimmed
}

export async function getCurrentSession() {
  return auth.api.getSession({
    headers: await headers(),
  })
}

export async function requireUser(currentPath = "/account") {
  const session = await getCurrentSession()
  if (!session?.user) {
    const safeNext = sanitizeNextPath(currentPath, "/account")
    redirect(`/login?next=${encodeURIComponent(safeNext)}`)
  }
  return session
}

export async function requireRole(
  allowedRoles: readonly UserRole[],
  currentPath = "/admin"
) {
  const session = await requireUser(currentPath)
  const profile = await getUserProfile(session.user.id)
  const role: UserRole = profile?.role ?? "customer"

  if (!allowedRoles.includes(role)) {
    redirect("/account?error=forbidden")
  }

  return { session, profile, role }
}
