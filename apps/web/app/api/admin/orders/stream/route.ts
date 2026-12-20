import { listKitchenOrders } from "@workspace/db/admin/operations"

import { requireApiStaffOrAdmin } from "@/lib/admin-auth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const authCtx = await requireApiStaffOrAdmin()
  if (!authCtx.ok) return authCtx.response

  const encoder = new TextEncoder()
  let lastSnapshot = ""
  let intervalId: ReturnType<typeof setInterval> | null = null

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const push = async () => {
        try {
          const orders = await listKitchenOrders()
          const payload = JSON.stringify({
            orders: orders.map((o) => ({
              id: o.id,
              number: o.number,
              status: o.status,
              fulfilment: o.fulfilment,
              tableLabel: o.tableLabel,
              totalKobo: o.totalKobo,
              placedAt: o.placedAt.toISOString(),
              guestName: o.guestName,
              guestPhone: o.guestPhone,
              note: o.note,
              deliveryZoneName: o.deliveryZone?.name ?? null,
              items: o.items.map((item) => ({
                id: item.id,
                nameSnapshot: item.nameSnapshot,
                quantity: item.quantity,
                note: item.note,
                options: item.options.map((op) => op.nameSnapshot),
              })),
            })),
          })
          if (payload !== lastSnapshot) {
            lastSnapshot = payload
            controller.enqueue(encoder.encode(`data: ${payload}\n\n`))
          }
        } catch {
          // Keep stream open on transient DB errors
        }
      }

      void push()
      intervalId = setInterval(() => {
        void push()
      }, 4000)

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
