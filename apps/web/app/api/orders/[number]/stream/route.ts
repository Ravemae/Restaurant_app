import {
  canUserAccessOrder,
  getUserProfile,
} from "@workspace/db/auth/accounts"
import { verifyOrderAccessToken } from "@workspace/db/auth/order-token"
import { getOrderByNumber } from "@workspace/db/commerce/orders"

import { getCurrentSession } from "@/lib/auth-guards"
import { getAuthSecret } from "@/lib/env"

export const dynamic = "force-dynamic"

export async function GET(
  req: Request,
  context: { params: Promise<{ number: string }> }
) {
  const { number } = await context.params
  const url = new URL(req.url)
  const token = url.searchParams.get("token")

  const [initialOrder, session] = await Promise.all([
    getOrderByNumber(number),
    getCurrentSession(),
  ])

  if (!initialOrder) {
    return new Response("Not found", { status: 404 })
  }

  const profile = session?.user
    ? await getUserProfile(session.user.id)
    : null
  const hasSession = canUserAccessOrder({
    orderUserId: initialOrder.userId,
    sessionUserId: session?.user?.id ?? null,
    sessionRole: profile?.role ?? null,
  })
  const hasToken =
    !hasSession && token
      ? verifyOrderAccessToken(
          initialOrder.number,
          initialOrder.guestEmail,
          token,
          getAuthSecret()
        )
      : false

  if (!hasSession && !hasToken) {
    return new Response("Not found", { status: 404 })
  }

  const encoder = new TextEncoder()
  let lastSnapshot = ""
  let intervalId: ReturnType<typeof setInterval> | null = null

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const pushSnapshot = async () => {
        try {
          const current = await getOrderByNumber(number)
          if (!current) return
          const payload = JSON.stringify({
            status: current.status,
            updatedAt: current.updatedAt,
            events: current.events.map((ev) => ({
              id: ev.id,
              toStatus: ev.toStatus,
              reason: ev.reason,
              createdAt: ev.createdAt,
            })),
          })
          if (payload !== lastSnapshot) {
            lastSnapshot = payload
            controller.enqueue(encoder.encode(`data: ${payload}\n\n`))
          }
        } catch {
          // Keep stream alive across transient read errors
        }
      }

      void pushSnapshot()
      intervalId = setInterval(() => {
        void pushSnapshot()
      }, 3000)

      req.signal.addEventListener("abort", () => {
        if (intervalId) clearInterval(intervalId)
        try {
          controller.close()
        } catch {
          // Already closed
        }
      })
    },
    cancel() {
      if (intervalId) clearInterval(intervalId)
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  })
}
