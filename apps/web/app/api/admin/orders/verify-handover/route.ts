import { NextResponse } from "next/server"
import { z } from "zod"

import { verifyAndCompleteHandover } from "@workspace/db/commerce/orders"

import { requireApiStaffOrAdmin } from "@/lib/admin-auth"
import { sendOrderStatusNotification } from "@/lib/notifications"

const verifyHandoverSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(4, "Please enter a valid order number.")
    .max(40),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit OTP code from the customer."),
})

export async function POST(req: Request) {
  const authCtx = await requireApiStaffOrAdmin()
  if (!authCtx.ok) return authCtx.response

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const parsed = verifyHandoverSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 }
    )
  }

  try {
    const result = await verifyAndCompleteHandover({
      orderNumber: parsed.data.orderNumber,
      code: parsed.data.code,
      actorId: authCtx.userId,
    })

    void sendOrderStatusNotification({
      orderNumber: result.orderNumber,
      toStatus: result.status,
    }).catch(() => {})

    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not verify handover code.",
      },
      { status: 400 }
    )
  }
}
