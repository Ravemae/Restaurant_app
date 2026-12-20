import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"

import { getDb } from "@workspace/db"
import { transitionOrder } from "@workspace/db/commerce/order-machine"
import { order } from "@workspace/db/schema"

import { requireApiStaffOrAdmin } from "@/lib/admin-auth"
import { sendOrderStatusNotification } from "@/lib/notifications"

const paramsSchema = z.object({ id: z.string().uuid() })
const bodySchema = z.object({
  toStatus: z.enum([
    "confirmed",
    "preparing",
    "ready",
    "out_for_delivery",
    "delivered",
    "picked_up",
    "cancelled",
    "refunded",
  ]),
  reason: z.string().trim().max(300).optional(),
})

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authCtx = await requireApiStaffOrAdmin()
  if (!authCtx.ok) return authCtx.response

  const parsedParams = paramsSchema.safeParse(await context.params)
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 })
  }

  const parsedBody = bodySchema.safeParse(await req.json())
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: parsedBody.error.issues[0]?.message ?? "Invalid status." },
      { status: 400 }
    )
  }

  if (parsedBody.data.toStatus === "cancelled" && !parsedBody.data.reason) {
    return NextResponse.json(
      { error: "Cancellation reason is required." },
      { status: 400 }
    )
  }

  try {
    const db = getDb()
    const updated = await transitionOrder({
      db,
      orderId: parsedParams.data.id,
      toStatus: parsedBody.data.toStatus,
      actorId: authCtx.userId,
      reason: parsedBody.data.reason,
    })

    const [ord] = await db
      .select({ number: order.number })
      .from(order)
      .where(eq(order.id, parsedParams.data.id))
      .limit(1)

    if (ord) {
      void sendOrderStatusNotification({
        orderNumber: ord.number,
        toStatus: parsedBody.data.toStatus,
      }).catch(() => {})
    }

    return NextResponse.json({ ok: true, order: updated })
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not transition order status.",
      },
      { status: 400 }
    )
  }
}
