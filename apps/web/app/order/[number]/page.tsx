import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import {
  canUserAccessOrder,
  getUserProfile,
} from "@workspace/db/auth/accounts"
import { verifyOrderAccessToken } from "@workspace/db/auth/order-token"
import { getOrderByNumber } from "@workspace/db/commerce/orders"
import { IsoconTrack } from "@workspace/ui/icons/isocons"
import { OrderLiveTracker } from "@/components/order/order-live-tracker"
import { OrderPaymentStatus } from "@/components/order/order-payment-status"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { getCurrentSession } from "@/lib/auth-guards"
import { getAuthSecret } from "@/lib/env"
import { formatNairaFromKobo } from "@/lib/format"
import { buildWhatsAppOrderUrl } from "@/lib/notifications"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Order Status",
  robots: { index: false, follow: false },
}

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "Awaiting payment confirmation",
  confirmed: "We've got your order",
  preparing: "Cooking now",
  ready: "Ready for pickup",
  out_for_delivery: "On its way",
  delivered: "Delivered",
  picked_up: "Picked up",
  cancelled: "Cancelled",
  refunded: "Refunded",
}

export default async function OrderStatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>
  searchParams: Promise<{
    token?: string
    status?: string
    tx_ref?: string
    transaction_id?: string
  }>
}) {
  const [{ number }, query, session] = await Promise.all([
    params,
    searchParams,
    getCurrentSession(),
  ])
  const token = query.token
  const order = await getOrderByNumber(number)
  if (!order) {
    notFound()
  }

  const profile = session?.user
    ? await getUserProfile(session.user.id)
    : null
  const hasSessionAccess = canUserAccessOrder({
    orderUserId: order.userId,
    sessionUserId: session?.user?.id ?? null,
    sessionRole: profile?.role ?? null,
  })
  const hasGuestTokenAccess =
    !hasSessionAccess && token
      ? verifyOrderAccessToken(
          order.number,
          order.guestEmail,
          token,
          getAuthSecret()
        )
      : false

  if (!hasSessionAccess && !hasGuestTokenAccess) {
    notFound()
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[70svh] max-w-[960px] space-y-fib-5u px-fib-2u py-fib-8u lg:px-fib-3u">
        <div className="flex flex-wrap items-center justify-between gap-fib-2u rounded-lg border border-border bg-card p-fib-3u shadow-card">
          <div className="space-y-1">
            <p className="text-fib-13 font-bold tracking-wider text-green-700 uppercase dark:text-yellow-500">
              Order {order.number}
            </p>
            <h1 className="text-fib-34 font-bold">
              {STATUS_LABELS[order.status] ?? order.status}
            </h1>
            <p className="text-fib-13 text-muted-foreground">
              Fulfilment: {order.fulfilment.replace("_", " ")}
              {order.tableLabel ? ` (${order.tableLabel})` : ""}
            </p>
          </div>
          <IsoconTrack size={89} />
        </div>

        <OrderPaymentStatus
          orderNumber={order.number}
          totalKobo={order.totalKobo}
          initialStatus={order.status}
          accessToken={token}
          returnedFromGateway={Boolean(
            query.status || query.tx_ref || query.transaction_id
          )}
          gatewayStatusParam={query.status}
          txRefParam={query.tx_ref}
          transactionIdParam={query.transaction_id}
        />

        {order.handoverCode &&
          !order.handoverVerifiedAt &&
          (order.status === "confirmed" ||
            order.status === "preparing" ||
            order.status === "ready" ||
            order.status === "out_for_delivery") && (
            <section className="flex flex-wrap items-center justify-between gap-fib-2u rounded-lg border border-yellow-600/40 bg-yellow-200/60 p-fib-3u shadow-card">
              <div className="space-y-1">
                <p className="text-fib-13 font-bold tracking-wider text-ink uppercase">
                  Handover OTP Code
                </p>
                <p className="text-fib-13 text-ink/80">
                  Share this code with the staff member or rider only when you
                  receive your meal.
                </p>
              </div>
              <div className="rounded-lg bg-green-950 px-fib-3u py-fib-1u font-display text-2xl font-extrabold tracking-[0.25em] text-yellow-500">
                {order.handoverCode}
              </div>
            </section>
          )}

        {order.handoverVerifiedAt && (
          <section className="rounded-lg border border-green-700/30 bg-green-700/10 p-fib-2u text-sm font-semibold text-green-950">
            Handover confirmed with OTP code. Enjoy your meal!
          </section>
        )}

        <OrderLiveTracker
          orderNumber={order.number}
          fulfilment={order.fulfilment}
          initialStatus={order.status}
          initialEvents={order.events.map((ev) => ({
            id: ev.id,
            toStatus: ev.toStatus,
            reason: ev.reason,
            createdAt: ev.createdAt.toISOString(),
          }))}
          accessToken={token}
          whatsappUrl={buildWhatsAppOrderUrl({
            orderNumber: order.number,
            status: order.status,
            totalKobo: order.totalKobo,
          })}
        />

        <section className="space-y-fib-2u rounded-lg border border-border bg-card p-fib-3u shadow-card">
          <h2 className="text-fib-21 font-bold">Items Ordered</h2>
          <ul className="divide-y divide-border text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-fib-2u py-fib-1u">
                <div>
                  <p className="font-bold">
                    {item.quantity}x {item.nameSnapshot}
                  </p>
                  {item.options.length > 0 && (
                    <p className="text-fib-13 text-muted-foreground">
                      {item.options.map((o) => o.nameSnapshot).join(" · ")}
                    </p>
                  )}
                </div>
                <span className="font-display font-bold">
                  {formatNairaFromKobo(item.lineTotalKobo)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-1 border-t border-border pt-fib-2u text-fib-13">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{formatNairaFromKobo(order.subtotalKobo)}</dd>
            </div>
            {order.deliveryFeeKobo > 0 && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery fee</dt>
                <dd>{formatNairaFromKobo(order.deliveryFeeKobo)}</dd>
              </div>
            )}
            {order.discountKobo > 0 && (
              <div className="flex justify-between text-green-700">
                <dt>Discount</dt>
                <dd>-{formatNairaFromKobo(order.discountKobo)}</dd>
              </div>
            )}
            <div className="flex justify-between pt-1 text-base font-bold">
              <dt>Total</dt>
              <dd>{formatNairaFromKobo(order.totalKobo)}</dd>
            </div>
          </dl>
        </section>

        <div>
          <Link
            href="/menu"
            className="inline-flex min-h-11 items-center rounded-full bg-yellow-500 px-fib-5u font-display text-sm font-bold text-ink hover:bg-yellow-600"
          >
            Back to menu
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
