import type { Metadata } from "next"
import Link from "next/link"
import { ShieldCheck } from "lucide-react"

import { listUserOrders } from "@workspace/db/auth/accounts"

import { SignOutButton } from "@/components/auth/sign-out-button"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { requireUser } from "@/lib/auth-guards"
import { formatNairaFromKobo } from "@/lib/format"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const [session, params] = await Promise.all([
    requireUser("/account"),
    searchParams,
  ])
  const allOrders = await listUserOrders(session.user.id)
  const orders = allOrders.filter((o) => o.status !== "pending_payment")

  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[70svh] max-w-[1240px] space-y-fib-5u px-fib-2u py-fib-8u lg:px-fib-3u">
        {params.error === "forbidden" && (
          <div
            role="alert"
            className="rounded-lg border border-spice/40 bg-spice/10 p-fib-2u text-sm font-medium text-spice"
          >
            You do not have staff or admin access to that page.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-fib-2u rounded-xl border border-border bg-card p-fib-3u shadow-card">
          <div className="space-y-1">
            <p className="text-fib-13 font-bold tracking-wider text-green-700 uppercase dark:text-yellow-500">
              Account · {session.user.role}
            </p>
            <h1 className="text-fib-34 font-bold">{session.user.name}</h1>
            <p className="text-fib-13 text-muted-foreground">
              {session.user.email}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-fib-2u">
            {(session.user.role === "staff" ||
              session.user.role === "admin") && (
              <Link
                href="/admin"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-green-700 px-fib-3u font-display text-sm font-bold text-white hover:bg-green-900"
              >
                <ShieldCheck className="size-4" />
                Kitchen & Admin
              </Link>
            )}
            <SignOutButton />
          </div>
        </div>

        <section className="space-y-fib-3u rounded-xl border border-border bg-card p-fib-3u shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-fib-21 font-bold">Order history</h2>
            <Link
              href="/menu"
              className="text-sm font-bold text-green-700 hover:underline"
            >
              Order again →
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No orders yet. Place an order from the menu and it will appear
              here automatically.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {orders.map((o) => {
                const showOtp =
                  Boolean(o.handoverCode) &&
                  !o.handoverVerifiedAt &&
                  (o.status === "confirmed" ||
                    o.status === "preparing" ||
                    o.status === "ready" ||
                    o.status === "out_for_delivery")

                return (
                  <li
                    key={o.id}
                    className="flex flex-wrap items-center justify-between gap-fib-2u py-fib-2u"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display font-bold">{o.number}</p>
                        {showOtp && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500 px-2.5 py-0.5 font-display text-xs font-extrabold tracking-wider text-ink">
                            OTP: {o.handoverCode}
                          </span>
                        )}
                        {o.handoverVerifiedAt && (
                          <span className="inline-flex items-center rounded-full bg-green-700/15 px-2.5 py-0.5 text-[0.6875rem] font-bold text-green-950">
                            Handover verified
                          </span>
                        )}
                      </div>
                      <p className="text-fib-13 text-muted-foreground capitalize">
                        {o.fulfilment.replace("_", " ")} ·{" "}
                        {o.status.replaceAll("_", " ")}
                      </p>
                      {showOtp && (
                        <p className="text-xs text-muted-foreground">
                          Give this 6-digit code to the staff/rider only when
                          you receive your meal.
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-fib-3u">
                      <span className="font-display font-bold">
                        {formatNairaFromKobo(o.totalKobo)}
                      </span>
                      <Link
                        href={`/order/${o.number}`}
                        className="inline-flex min-h-11 items-center rounded-full border border-border px-fib-3u text-sm font-bold hover:bg-muted"
                      >
                        View order
                      </Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
