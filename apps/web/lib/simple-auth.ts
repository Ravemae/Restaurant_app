import {
  randomBytes,
  randomUUID,
  scrypt as scryptCb,
  timingSafeEqual,
} from "node:crypto"
import { promisify } from "node:util"
import { and, eq, gt } from "drizzle-orm"
import { cookies } from "next/headers"

import { getDb } from "@workspace/db"
import type { UserRole } from "@workspace/db/auth/accounts"
import { account, session, user } from "@workspace/db/schema"

import { getServerEnv } from "./env"

const scrypt = promisify(scryptCb)

export const SESSION_COOKIE_NAME = "fub_session"
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30 // 30 days

export interface AuthSession {
  sessionId: string
  user: {
    id: string
    name: string
    email: string
    role: UserRole
    phone: string | null
    image: string | null
    emailVerified: boolean
    createdAt: Date
  }
}

export function resolveAppBaseUrl(): string {
  const env = getServerEnv()
  if (env.BETTER_AUTH_URL) return env.BETTER_AUTH_URL
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  return "http://localhost:3000"
}

export function isGoogleOAuthConfigured(): boolean {
  const env = getServerEnv()
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex")
  const derived = (await scrypt(password, salt, 64)) as Buffer
  return `${salt}:${derived.toString("hex")}`
}

export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const [salt, keyHex] = stored.split(":")
  if (!salt || !keyHex) return false
  const derived = (await scrypt(password, salt, 64)) as Buffer
  const storedBuf = Buffer.from(keyHex, "hex")
  if (derived.length !== storedBuf.length) return false
  return timingSafeEqual(derived, storedBuf)
}

export async function createDbSession(userId: string) {
  const db = getDb()
  const token = randomBytes(32).toString("hex")
  const id = randomUUID()
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)

  await db.insert(session).values({
    id,
    token,
    userId,
    expiresAt,
  })

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  })

  return { id, token, expiresAt }
}

export async function getSessionFromCookies(): Promise<AuthSession | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (!token) return null

  const db = getDb()
  const [row] = await db
    .select({
      sessionId: session.id,
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      image: user.image,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    })
    .from(session)
    .innerJoin(user, eq(session.userId, user.id))
    .where(and(eq(session.token, token), gt(session.expiresAt, new Date())))
    .limit(1)

  if (!row) return null

  return {
    sessionId: row.sessionId,
    user: {
      id: row.userId,
      name: row.name,
      email: row.email,
      role: row.role,
      phone: row.phone,
      image: row.image,
      emailVerified: row.emailVerified,
      createdAt: row.createdAt,
    },
  }
}

export async function destroyCurrentSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (token) {
    const db = getDb()
    await db.delete(session).where(eq(session.token, token))
  }
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  })
}

export async function findOrCreateGoogleUser(params: {
  googleId: string
  email: string
  name: string
  picture?: string
}) {
  const db = getDb()
  const email = params.email.trim().toLowerCase()

  const [existingUser] = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(eq(user.email, email))
    .limit(1)

  if (existingUser) {
    // Ensure Google account row exists without blocking existing email/password users.
    const [existingAcc] = await db
      .select({ id: account.id })
      .from(account)
      .where(
        and(
          eq(account.userId, existingUser.id),
          eq(account.providerId, "google")
        )
      )
      .limit(1)

    if (!existingAcc) {
      await db.insert(account).values({
        id: randomUUID(),
        accountId: params.googleId,
        providerId: "google",
        userId: existingUser.id,
      })
    }

    return existingUser
  }

  const newUserId = randomUUID()
  await db.insert(user).values({
    id: newUserId,
    name: params.name.trim() || email.split("@")[0] || "Customer",
    email,
    emailVerified: true,
    image: params.picture ?? null,
    role: "customer",
  })

  await db.insert(account).values({
    id: randomUUID(),
    accountId: params.googleId,
    providerId: "google",
    userId: newUserId,
  })

  return { id: newUserId, role: "customer" as UserRole }
}
