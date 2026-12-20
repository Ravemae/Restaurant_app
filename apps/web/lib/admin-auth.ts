import { NextResponse } from "next/server"

import { getUserProfile, type UserRole } from "@workspace/db/auth/accounts"

import { getCurrentSession } from "./auth-guards"

export type AdminApiContext =
  | {
      ok: true
      userId: string
      role: UserRole
    }
  | {
      ok: false
      response: NextResponse
    }

export async function requireApiRole(
  allowed: readonly UserRole[]
): Promise<AdminApiContext> {
  const session = await getCurrentSession()
  if (!session?.user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  const profile = await getUserProfile(session.user.id)
  const role: UserRole = profile?.role ?? "customer"
  if (!allowed.includes(role)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    }
  }

  return { ok: true, userId: session.user.id, role }
}

export function requireApiStaffOrAdmin() {
  return requireApiRole(["staff", "admin"])
}

export function requireApiAdmin() {
  return requireApiRole(["admin"])
}
