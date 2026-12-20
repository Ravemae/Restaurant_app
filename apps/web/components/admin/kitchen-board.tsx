"use client"

import * as React from "react"
import { Bell, BellOff, Printer, RefreshCw } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

import { formatNairaFromKobo } from "@/lib/format"

export interface KitchenOrderCard {
  id: string
  number: string
  status: string
  fulfilment: string
  tableLabel: string | null
  totalKobo: number
  placedAt: string
  guestName: string
  guestPhone: string
  note: string | null
  deliveryZoneName: string | null
  items: Array<{
    id: string
    nameSnapshot: string
    quantity: number
    note: string | null
    options: string[]
  }>
}

const COLUMNS: Array<{ status: string; title: string }> = [
  { status: "confirmed", title: "New (Confirmed)" },
  { status: "preparing", title: "Cooking" },
  { status: "ready", title: "Ready" },
  { status: "out_for_delivery", title: "Out for delivery" },
]

function minutesSince(iso: string, nowMs: number): number {
  return Math.max(0, Math.floor((nowMs - new Date(iso).getTime()) / 60_000))
}

export function KitchenBoard({
  initialOrders,
}: {
  initialOrders: KitchenOrderCard[]
}) {
  const [orders, setOrders] = React.useState<KitchenOrderCard[]>(initialOrders)
  const [soundOn, setSoundOn] = React.useState(false)
  const [busyOrderId, setBusyOrderId] = React.useState<string | null>(null)
  const [actionError, setActionError] = React.useState<string | null>(null)
  const [nowMs, setNowMs] = React.useState(() => Date.now())
  const prevConfirmedIds = React.useRef<Set<string>>(
    new Set(
      initialOrders.filter((o) => o.status === "confirmed").map((o) => o.id)
    )
  )

  React.useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 30_000)
    return () => window.clearInterval(t)
  }, [])

  React.useEffect(() => {
    const source = new EventSource("/api/admin/orders/stream")
    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as { orders?: KitchenOrderCard[] }
        if (!Array.isArray(data.orders)) return

        const nextConfirmed = data.orders.filter(
          (o) => o.status === "confirmed"
        )
        const hasBrandNew = nextConfirmed.some(
          (o) => !prevConfirmedIds.current.has(o.id)
        )
        prevConfirmedIds.current = new Set(nextConfirmed.map((o) => o.id))

        if (hasBrandNew && soundOn && typeof window !== "undefined") {
          try {
            const ctx = new AudioContext()
            const osc = ctx.createOscillator()
            osc.frequency.value = 660
            osc.connect(ctx.destination)
            osc.start()
            osc.stop(ctx.currentTime + 0.15)
          } catch {
            // AudioContext blocked or unsupported
          }
        }

        setOrders(data.orders)
      } catch {
        // Ignore malformed SSE payload
      }
    }

    return () => source.close()
  }, [soundOn])

  const handleTransition = async (
    orderId: string,
    toStatus: string,
    reason?: string
  ) => {
    setActionError(null)
    setBusyOrderId(orderId)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/transition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toStatus, reason }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        setActionError(data.error ?? "Status update failed.")
        return
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: toStatus } : o))
      )
    } finally {
      setBusyOrderId(null)
    }
  }

  const handleReconcile = async (orderId: string) => {
    setActionError(null)
    setBusyOrderId(orderId)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/reconcile`, {
        method: "POST",
      })
      const data = (await res.json()) as { outcome?: string; error?: string }
      if (!res.ok) {
        setActionError(data.error ?? "Could not reconcile payment.")
        return
      }
      if (data.outcome === "confirmed") {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, status: "confirmed" } : o
          )
        )
      }
    } finally {
      setBusyOrderId(null)
    }
  }

  const pendingPayments = orders.filter((o) => o.status === "pending_payment")

  return (
    <div className="space-y-fib-3u">
      <div className="flex flex-wrap items-center justify-between gap-fib-2u">
        <p className="text-sm text-muted-foreground">
          Live kitchen display — new orders stream automatically every 4s.
        </p>
        <div className="flex items-center gap-fib-2u">
          <button
            type="button"
            onClick={() => setSoundOn((v) => !v)}
            className={cn(
              "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-fib-3u font-display text-xs font-bold",
              soundOn
                ? "border-green-700 bg-green-700 text-white"
                : "border-border bg-card text-foreground"
            )}
          >
            {soundOn ? (
              <Bell className="size-4" />
            ) : (
              <BellOff className="size-4" />
            )}
            {soundOn ? "Chime ON" : "Chime OFF"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-fib-3u font-display text-xs font-bold hover:bg-muted"
          >
            <Printer className="size-4" />
            Print view
          </button>
        </div>
      </div>

      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-spice/40 bg-spice/10 p-fib-2u text-sm font-medium text-spice"
        >
          {actionError}
        </p>
      )}

      {pendingPayments.length > 0 && (
        <section className="rounded-xl border border-border bg-card p-fib-2u shadow-card">
          <p className="mb-fib-1u text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Awaiting payment ({pendingPayments.length})
          </p>
          <div className="flex flex-wrap gap-fib-2u">
            {pendingPayments.slice(0, 8).map((ord) => (
              <div
                key={ord.id}
                className="flex items-center gap-2 rounded-lg border border-border bg-background px-fib-2u py-1.5 text-xs"
              >
                <span className="font-display font-bold">{ord.number}</span>
                <span>{formatNairaFromKobo(ord.totalKobo)}</span>
                <button
                  type="button"
                  disabled={busyOrderId === ord.id}
                  onClick={() => void handleReconcile(ord.id)}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full bg-yellow-500 px-2.5 font-display font-bold text-ink hover:bg-yellow-600 disabled:opacity-60"
                >
                  <RefreshCw className="size-3" />
                  Reconcile
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-fib-3u md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const colOrders = orders.filter((o) => o.status === col.status)
          return (
            <section
              key={col.status}
              className="flex flex-col gap-fib-2u rounded-xl border border-border bg-sun-200/40 p-fib-2u"
            >
              <div className="flex items-center justify-between px-1">
                <h2 className="font-display text-sm font-extrabold uppercase">
                  {col.title}
                </h2>
                <span className="rounded-full bg-card px-2 py-0.5 font-display text-xs font-bold">
                  {colOrders.length}
                </span>
              </div>

              {colOrders.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border bg-card/50 p-fib-3u text-center text-xs text-muted-foreground">
                  Empty
                </p>
              ) : (
                colOrders.map((ord) => {
                  const ageMin = minutesSince(ord.placedAt, nowMs)
                  const ageTone =
                    ageMin >= 20
                      ? "bg-spice text-white"
                      : ageMin >= 10
                        ? "bg-yellow-500 text-ink"
                        : "bg-green-700/10 text-green-950"

                  const nextActions: Array<{
                    label: string
                    to: string
                    tone?: "primary" | "secondary"
                  }> = []
                  if (ord.status === "confirmed") {
                    nextActions.push({
                      label: "Start cooking",
                      to: "preparing",
                      tone: "primary",
                    })
                  } else if (ord.status === "preparing") {
                    nextActions.push({
                      label: "Mark ready",
                      to: "ready",
                      tone: "primary",
                    })
                  } else if (ord.status === "ready") {
                    if (ord.fulfilment === "delivery") {
                      nextActions.push({
                        label: "Dispatch rider",
                        to: "out_for_delivery",
                        tone: "primary",
                      })
                    } else {
                      nextActions.push({
                        label:
                          ord.fulfilment === "dine_in"
                            ? "Served"
                            : "Handed over",
                        to: "picked_up",
                        tone: "primary",
                      })
                    }
                  } else if (ord.status === "out_for_delivery") {
                    nextActions.push({
                      label: "Mark delivered",
                      to: "delivered",
                      tone: "primary",
                    })
                  }

                  return (
                    <article
                      key={ord.id}
                      className="space-y-fib-2u rounded-xl border border-border bg-card p-fib-2u shadow-warm-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-base font-extrabold">
                            {ord.number}
                          </p>
                          <p className="text-xs font-semibold text-muted-foreground capitalize">
                            {ord.fulfilment.replace("_", " ")}
                            {ord.tableLabel ? ` · ${ord.tableLabel}` : ""}
                            {ord.deliveryZoneName
                              ? ` · ${ord.deliveryZoneName}`
                              : ""}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-display text-xs font-bold",
                            ageTone
                          )}
                        >
                          {ageMin}m
                        </span>
                      </div>

                      <ul className="space-y-1 border-y border-border py-fib-1u text-sm">
                        {ord.items.map((item) => (
                          <li key={item.id}>
                            <p className="font-bold">
                              {item.quantity}x {item.nameSnapshot}
                            </p>
                            {item.options.length > 0 && (
                              <p className="text-xs text-muted-foreground">
                                {item.options.join(" · ")}
                              </p>
                            )}
                            {item.note && (
                              <p className="text-xs font-medium text-spice">
                                Note: {item.note}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>

                      {ord.note && (
                        <p className="rounded bg-sun-200/70 px-2 py-1 text-xs font-medium text-ink">
                          Order note: {ord.note}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                          {ord.guestName} · {ord.guestPhone}
                        </span>
                        <span className="font-display font-bold text-foreground">
                          {formatNairaFromKobo(ord.totalKobo)}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-fib-1u pt-1">
                        {nextActions.map((act) => (
                          <button
                            key={act.to}
                            type="button"
                            disabled={busyOrderId === ord.id}
                            onClick={() => void handleTransition(ord.id, act.to)}
                            className="min-h-11 flex-1 cursor-pointer rounded-full bg-yellow-500 px-fib-2u font-display text-xs font-bold text-ink hover:bg-yellow-600 disabled:opacity-60"
                          >
                            {act.label}
                          </button>
                        ))}
                      </div>
                    </article>
                  )
                })
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
