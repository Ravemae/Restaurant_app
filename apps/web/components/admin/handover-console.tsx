"use client"

import * as React from "react"
import { CheckCircle2, KeyRound, Loader2, ShieldCheck } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { formatNairaFromKobo } from "@/lib/format"

export interface HandoverQueueCard {
  id: string
  number: string
  status: string
  fulfilment: string
  tableLabel: string | null
  guestName: string
  guestPhone: string
  totalKobo: number
  placedAt: string
}

const STATUS_BADGE: Record<string, string> = {
  confirmed: "bg-sun-200 text-ink",
  preparing: "bg-yellow-200 text-ink",
  ready: "bg-green-700 text-white",
  out_for_delivery: "bg-green-950 text-yellow-500",
}

export function HandoverConsole({
  initialOrders,
}: {
  initialOrders: HandoverQueueCard[]
}) {
  const [orders, setOrders] = React.useState<HandoverQueueCard[]>(initialOrders)
  const [orderNumber, setOrderNumber] = React.useState("")
  const [code, setCode] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    const trimmedOrder = orderNumber.trim().toUpperCase()
    const trimmedCode = code.trim()
    if (!trimmedOrder) {
      setError("Enter or select an order number first.")
      return
    }
    if (!/^\d{6}$/.test(trimmedCode)) {
      setError("Enter the 6-digit OTP code shown in the customer's My Orders.")
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/admin/orders/verify-handover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: trimmedOrder,
          code: trimmedCode,
        }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        orderNumber?: string
        status?: string
        guestName?: string
        error?: string
      }

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Verification failed. Please check the code.")
        return
      }

      setSuccess(
        `Order ${data.orderNumber} (${data.guestName}) marked as ${data.status?.replace("_", " ")}!`
      )
      setOrders((prev) => prev.filter((o) => o.number !== data.orderNumber))
      setOrderNumber("")
      setCode("")
    } catch {
      setError("Network error while verifying code. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid gap-fib-5u lg:grid-cols-[420px_1fr]">
      {/* OTP Verification Form */}
      <section className="h-fit space-y-fib-3u rounded-xl border border-border bg-card p-fib-3u shadow-card">
        <div className="flex items-start gap-fib-2u">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-yellow-500 text-ink">
            <KeyRound className="size-5" />
          </span>
          <div className="space-y-1">
            <h2 className="text-fib-21 font-bold">Verify Meal Handover</h2>
            <p className="text-fib-13 text-muted-foreground">
              Ask the customer for the 6-digit OTP code inside their{" "}
              <strong>My Orders</strong> page before handing over the food.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-fib-2u">
          <div>
            <label
              htmlFor="handover-order-number"
              className="block text-fib-13 font-semibold"
            >
              Order number
            </label>
            <Input
              id="handover-order-number"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="NK-261221-1234"
              autoComplete="off"
              className="mt-1 font-display tracking-wider uppercase"
            />
          </div>

          <div>
            <label
              htmlFor="handover-otp-code"
              className="block text-fib-13 font-semibold"
            >
              6-digit customer OTP
            </label>
            <Input
              id="handover-otp-code"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) =>
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              autoComplete="off"
              className="mt-1 text-center font-display text-2xl font-bold tracking-[0.35em]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-spice/40 bg-spice/10 p-fib-2u text-fib-13 font-semibold text-spice"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-md border border-green-700/30 bg-green-700/10 p-fib-2u text-fib-13 font-semibold text-green-950"
            >
              <CheckCircle2 className="size-4 shrink-0 text-green-700" />
              <span>{success}</span>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="w-full rounded-full"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <ShieldCheck className="size-4" />
                Confirm Handover
              </>
            )}
          </Button>
        </form>
      </section>

      {/* Active Orders Queue */}
      <section className="space-y-fib-3u rounded-xl border border-border bg-card p-fib-3u shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-fib-21 font-bold">
              Active Orders ({orders.length})
            </h2>
            <p className="text-fib-13 text-muted-foreground">
              Tap an order to pre-fill its number on the left. OTP codes are
              hidden from staff for security.
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-fib-5u text-center text-sm text-muted-foreground">
            No active orders awaiting handover right now.
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {orders.map((ord) => {
              const selected = orderNumber.trim().toUpperCase() === ord.number
              return (
                <li key={ord.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderNumber(ord.number)
                      setError(null)
                      setSuccess(null)
                    }}
                    className={cn(
                      "flex min-h-11 w-full cursor-pointer flex-wrap items-center justify-between gap-fib-2u rounded-lg px-fib-2u py-fib-2u text-left transition-colors",
                      selected
                        ? "bg-yellow-200/70 ring-2 ring-yellow-500"
                        : "hover:bg-muted/60"
                    )}
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold">
                          {ord.number}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[0.6875rem] font-bold uppercase",
                            STATUS_BADGE[ord.status] ?? "bg-muted text-ink"
                          )}
                        >
                          {ord.status.replaceAll("_", " ")}
                        </span>
                      </div>
                      <p className="text-fib-13 text-muted-foreground">
                        {ord.guestName} · {ord.guestPhone} ·{" "}
                        <span className="capitalize">
                          {ord.fulfilment.replace("_", " ")}
                          {ord.tableLabel ? ` (${ord.tableLabel})` : ""}
                        </span>
                      </p>
                    </div>
                    <span className="font-display font-bold">
                      {formatNairaFromKobo(ord.totalKobo)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
