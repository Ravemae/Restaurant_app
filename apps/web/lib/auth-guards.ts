import { redirect } from "next/navigation"

import type { UserRole } from "@workspace/db/auth/accounts"

import { getSessionFromCookies, type AuthSession } from "./simple-auth"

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

export async function getCurrentSession(): Promise<AuthSession | null> {
  return getSessionFromCookies()
}

export async function requireUser(
  currentPath = "/account"
): Promise<AuthSession> {
  const session = await getSessionFromCookies()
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
  const role: UserRole = session.user.role
  if (!allowedRoles.includes(role)) {
    redirect("/account?error=forbidden")
  }
  return { session, profile: session.user, role }
}
