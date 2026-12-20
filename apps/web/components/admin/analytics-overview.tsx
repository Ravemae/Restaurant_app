"use client"

import * as React from "react"
import Link from "next/link"
import {
  ChefHat,
  Clock,
  Download,
  ShoppingBag,
  TrendingUp,
} from "lucide-react"

import { formatNairaFromKobo } from "@/lib/format"

interface DailyPoint {
  date: string
  label: string
  revenueKobo: number
  orders: number
}

interface OverviewData {
  todayOrders: number
  todayRevenueKobo: number
  activeKitchenCount: number
  pendingPaymentCount: number
  dailySeries: DailyPoint[]
  fulfilmentCounts: { pickup: number; delivery: number; dine_in: number }
  topDishes: Array<{ name: string; quantity: number; revenueKobo: number }>
  recentOrders: Array<{
    id: string
    number: string
    status: string
    fulfilment: string
    totalKobo: number
    placedAt: string
    guestName: string
  }>
}

export function AnalyticsOverview({
  userName,
  data,
}: {
  userName: string
  data: OverviewData
}) {
  const maxRevenue = Math.max(
    1,
    ...data.dailySeries.map((d) => d.revenueKobo)
  )

  const handleExportCsv = () => {
    const header = ["Date", "Orders", "Revenue (NGN)"]
    const rows = data.dailySeries.map((d) => [
      d.date,
      String(d.orders),
      (d.revenueKobo / 100).toFixed(2),
    ])
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `sales-7d-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-fib-5u">
      <div className="flex flex-wrap items-center justify-between gap-fib-2u">
        <div>
          <h2 className="font-display text-2xl font-bold">
            Welcome back, {userName.split(" ")[0]}
          </h2>
          <p className="text-sm text-muted-foreground">
            Live kitchen volume, 7-day sales trend, and top-performing dishes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-fib-3u font-display text-sm font-bold shadow-warm-sm hover:bg-muted"
        >
          <Download className="size-4" />
          Export 7-day CSV
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-fib-3u sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-fib-3u shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-fib-13 font-bold text-muted-foreground">
              Today&apos;s Revenue
            </span>
            <span className="flex size-10 items-center justify-center rounded-full bg-green-700/10 text-green-700">
              <TrendingUp className="size-5" />
            </span>
          </div>
          <p className="mt-fib-2u font-display text-2xl font-extrabold">
            {formatNairaFromKobo(data.todayRevenueKobo)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Confirmed paid orders today
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-fib-3u shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-fib-13 font-bold text-muted-foreground">
              Orders Today
            </span>
            <span className="flex size-10 items-center justify-center rounded-full bg-yellow-500/20 text-ink">
              <ShoppingBag className="size-5" />
            </span>
          </div>
          <p className="mt-fib-2u font-display text-2xl font-extrabold">
            {data.todayOrders}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Pickup · Delivery · Dine-in
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-fib-3u shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-fib-13 font-bold text-muted-foreground">
              Active in Kitchen
            </span>
            <span className="flex size-10 items-center justify-center rounded-full bg-green-700/10 text-green-700">
              <ChefHat className="size-5" />
            </span>
          </div>
          <p className="mt-fib-2u font-display text-2xl font-extrabold">
            {data.activeKitchenCount}
          </p>
          <Link
            href="/admin/orders"
            className="mt-1 inline-block text-xs font-bold text-green-700 hover:underline"
          >
            Open kitchen board →
          </Link>
        </div>

        <div className="rounded-xl border border-border bg-card p-fib-3u shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-fib-13 font-bold text-muted-foreground">
              Awaiting Payment
            </span>
            <span className="flex size-10 items-center justify-center rounded-full bg-spice/10 text-spice">
              <Clock className="size-5" />
            </span>
          </div>
          <p className="mt-fib-2u font-display text-2xl font-extrabold">
            {data.pendingPaymentCount}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Reconcile from kitchen board
          </p>
        </div>
      </div>

      {/* Main Chart + Top Dishes */}
      <div className="grid gap-fib-3u lg:grid-cols-13">
        <section className="rounded-xl border border-border bg-card p-fib-3u shadow-card lg:col-span-8">
          <div className="mb-fib-3u flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold">
                7-Day Sales Report
              </h3>
              <p className="text-fib-13 text-muted-foreground">
                Daily paid revenue across all fulfilment channels
              </p>
            </div>
          </div>

          <div className="grid h-56 grid-cols-7 items-end gap-fib-2u pt-fib-2u">
            {data.dailySeries.map((day) => {
              const heightPct = Math.max(
                8,
                Math.round((day.revenueKobo / maxRevenue) * 100)
              )
              return (
                <div
                  key={day.date}
                  className="flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="text-[0.6875rem] font-bold text-muted-foreground">
                    {day.orders}
                  </span>
                  <div
                    title={`${day.label}: ${formatNairaFromKobo(day.revenueKobo)} (${day.orders} orders)`}
                    className="w-full max-w-10 rounded-t-lg bg-green-700 transition-all hover:bg-yellow-500"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-xs font-bold">{day.label}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="space-y-fib-3u rounded-xl border border-border bg-card p-fib-3u shadow-card lg:col-span-5">
          <h3 className="font-display text-lg font-bold">Top Dishes</h3>
          {data.topDishes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No dish sales recorded yet.
            </p>
          ) : (
            <ul className="space-y-fib-2u">
              {data.topDishes.map((dish) => (
                <li
                  key={dish.name}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold">{dish.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {dish.quantity} sold
                    </p>
                  </div>
                  <span className="font-display font-bold">
                    {formatNairaFromKobo(dish.revenueKobo)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-border pt-fib-2u">
            <p className="mb-1 text-xs font-bold text-muted-foreground uppercase">
              Fulfilment mix (7d)
            </p>
            <div className="flex flex-wrap gap-fib-2u text-xs font-bold">
              <span className="rounded-full bg-sun-200 px-2.5 py-1 text-ink">
                Pickup: {data.fulfilmentCounts.pickup}
              </span>
              <span className="rounded-full bg-sun-200 px-2.5 py-1 text-ink">
                Delivery: {data.fulfilmentCounts.delivery}
              </span>
              <span className="rounded-full bg-sun-200 px-2.5 py-1 text-ink">
                Dine-in: {data.fulfilmentCounts.dine_in}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Orders */}
      <section className="rounded-xl border border-border bg-card p-fib-3u shadow-card">
        <div className="mb-fib-2u flex items-center justify-between">
          <h3 className="font-display text-lg font-bold">Recent Orders</h3>
          <Link
            href="/admin/orders"
            className="text-sm font-bold text-green-700 hover:underline"
          >
            Manage in Kitchen Board →
          </Link>
        </div>

        {data.recentOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground uppercase">
                <tr>
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">Fulfilment</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.recentOrders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-2.5 pr-4 font-display font-bold">
                      <Link
                        href={`/order/${ord.number}`}
                        className="hover:underline"
                      >
                        {ord.number}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4">{ord.guestName}</td>
                    <td className="py-2.5 pr-4 capitalize">
                      {ord.fulfilment.replace("_", " ")}
                    </td>
                    <td className="py-2.5 pr-4 capitalize">
                      {ord.status.replaceAll("_", " ")}
                    </td>
                    <td className="py-2.5 text-right font-display font-bold">
                      {formatNairaFromKobo(ord.totalKobo)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
