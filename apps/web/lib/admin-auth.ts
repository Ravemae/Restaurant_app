import { NextResponse } from "next/server"

import type { UserRole } from "@workspace/db/auth/accounts"

import { getSessionFromCookies } from "./simple-auth"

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
  const session = await getSessionFromCookies()
  if (!session?.user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  if (!allowed.includes(session.user.role)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    }
  }

  return { ok: true, userId: session.user.id, role: session.user.role }
}

export function requireApiStaffOrAdmin() {
  return requireApiRole(["staff", "admin"])
}

export function requireApiAdmin() {
  return requireApiRole(["admin"])
}
