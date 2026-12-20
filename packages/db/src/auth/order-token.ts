import { createHmac, timingSafeEqual } from "node:crypto"

function buildPayload(orderNumber: string, email: string): string {
  return `${orderNumber.trim().toUpperCase()}:${email.trim().toLowerCase()}`
}

export function signOrderAccessToken(
  orderNumber: string,
  email: string,
  secret: string
): string {
  const hmac = createHmac("sha256", secret)
  hmac.update(buildPayload(orderNumber, email))
  return hmac.digest("hex")
}

export function verifyOrderAccessToken(
  orderNumber: string,
  email: string,
  token: string | null | undefined,
  secret: string
): boolean {
  if (!token || typeof token !== "string") return false
  const expected = signOrderAccessToken(orderNumber, email, secret)
  const a = Buffer.from(token.trim(), "utf8")
  const b = Buffer.from(expected, "utf8")
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}
