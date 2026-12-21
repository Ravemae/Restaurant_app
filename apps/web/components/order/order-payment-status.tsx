"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CreditCard, Loader2, RefreshCw } from "lucide-react"

import { useCart } from "@/components/cart/cart-provider"
import { formatNairaFromKobo } from "@/lib/format"

interface OrderPaymentStatusProps {
  orderNumber: string
  totalKobo: number
  initialStatus: string
  accessToken?: string
  returnedFromGateway?: boolean
  gatewayStatusParam?: string
  txRefParam?: string
  transactionIdParam?: string
}

export function OrderPaymentStatus({
  orderNumber,
  totalKobo,
  initialStatus,
  accessToken,
  returnedFromGateway = false,
  gatewayStatusParam,
  txRefParam,
  transactionIdParam,
}: OrderPaymentStatusProps) {
  const router = useRouter()
  const { clear: clearCart } = useCart()
  const [status, setStatus] = React.useState(initialStatus)
  const [polling, setPolling] = React.useState(
    returnedFromGateway && initialStatus === "pending_payment"
  )
  const [initiating, setInitiating] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const clearedRef = React.useRef(false)

  // Clear the cart only once the order is genuinely paid/confirmed.
  // If payment fails or is cancelled, the customer keeps all items in their cart.
  React.useEffect(() => {
    if (clearedRef.current) return
    if (
      status === "confirmed" ||
      status === "preparing" ||
      status === "ready" ||
      status === "out_for_delivery" ||
      status === "delivered" ||
      status === "picked_up"
    ) {
      clearedRef.current = true
      clearCart()
    }
  }, [status, clearCart])

  React.useEffect(() => {
    if (!polling || status !== "pending_payment") return

    let cancelled = false
    let attempts = 0
    const maxAttempts = 12

    const checkStatus = async () => {
      attempts += 1
      try {
        const params = new URLSearchParams()
        if (accessToken) params.set("token", accessToken)
        if (txRefParam) params.set("tx_ref", txRefParam)
        if (transactionIdParam) params.set("transaction_id", transactionIdParam)
        const qs = params.toString() ? `?${params.toString()}` : ""
        const res = await fetch(
          `/api/orders/${encodeURIComponent(orderNumber)}/status${qs}`,
          { cache: "no-store" }
        )
        if (!cancelled && res.ok) {
          const data = (await res.json()) as { status?: string }
          if (data.status && data.status !== "pending_payment") {
            setStatus(data.status)
            setPolling(false)
            window.clearInterval(timer)
            router.refresh()
            return
          }
        }
      } catch {
        // Ignore transient polling errors
      }
      if (!cancelled && attempts >= maxAttempts) {
        setPolling(false)
        window.clearInterval(timer)
      }
    }

    const timer = window.setInterval(() => {
      void checkStatus()
    }, 2500)
    void checkStatus()

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [polling, status, orderNumber, accessToken, txRefParam, transactionIdParam, router])

  if (status !== "pending_payment") {
    return null
  }

  const handlePayNow = async () => {
    setError(null)
    setInitiating(true)
    try {
      const res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber,
          token: accessToken,
        }),
      })
      const data = (await res.json()) as {
        paymentUrl?: string
        error?: string
      }
      if (!res.ok || !data.paymentUrl) {
        setError(data.error ?? "Could not start Flutterwave payment.")
        return
      }
      window.location.assign(data.paymentUrl)
    } catch {
      setError("Network error while starting payment.")
    } finally {
      setInitiating(false)
    }
  }

  const wasCancelledOrFailed =
    gatewayStatusParam === "cancelled" || gatewayStatusParam === "failed"

  return (
    <section className="space-y-fib-2u rounded-lg border border-yellow-600/40 bg-yellow-200/50 p-fib-3u shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-fib-2u">
        <div className="space-y-1">
          <p className="font-display text-lg font-bold text-ink">
            {polling
              ? "Confirming payment…"
              : wasCancelledOrFailed
                ? "Payment was not completed"
                : "Complete your payment"}
          </p>
          <p className="text-fib-13 text-muted-foreground">
            {polling
              ? "Waiting for Flutterwave webhook verification. This usually takes a few seconds."
              : `Pay ${formatNairaFromKobo(totalKobo)} securely via card, bank transfer, or USSD.`}
          </p>
        </div>

        {polling ? (
          <div className="inline-flex min-h-11 items-center gap-2 rounded-full bg-card px-fib-3u text-sm font-bold text-ink">
            <Loader2 className="size-4 animate-spin text-green-700" />
            Verifying
          </div>
        ) : (
          <button
            type="button"
            disabled={initiating}
            onClick={() => void handlePayNow()}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-yellow-500 px-fib-5u font-display text-sm font-bold text-ink hover:bg-yellow-600 disabled:opacity-60"
          >
            {initiating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : wasCancelledOrFailed ? (
              <RefreshCw className="size-4" />
            ) : (
              <CreditCard className="size-4" />
            )}
            {returnedFromGateway ? "Try payment again" : "Pay with Flutterwave"}
          </button>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-spice/40 bg-spice/10 px-fib-2u py-fib-1u text-fib-13 font-medium text-spice"
        >
          {error}
        </p>
      )}
    </section>
  )
}
