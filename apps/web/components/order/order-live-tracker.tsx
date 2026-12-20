"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, Clock, MessageCircle } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

interface OrderTimelineEvent {
  id: string
  toStatus: string
  reason: string | null
  createdAt: string | Date
}

interface OrderLiveTrackerProps {
  orderNumber: string
  fulfilment: string
  initialStatus: string
  initialEvents: OrderTimelineEvent[]
  accessToken?: string
  whatsappUrl?: string | null
}

const STEPS_BY_FULFILMENT: Record<
  string,
  Array<{ key: string; label: string }>
> = {
  delivery: [
    { key: "confirmed", label: "Confirmed" },
    { key: "preparing", label: "Cooking" },
    { key: "ready", label: "Packed" },
    { key: "out_for_delivery", label: "On the way" },
    { key: "delivered", label: "Delivered" },
  ],
  pickup: [
    { key: "confirmed", label: "Confirmed" },
    { key: "preparing", label: "Cooking" },
    { key: "ready", label: "Ready" },
    { key: "picked_up", label: "Picked up" },
  ],
  dine_in: [
    { key: "confirmed", label: "Confirmed" },
    { key: "preparing", label: "Cooking" },
    { key: "ready", label: "Ready" },
    { key: "picked_up", label: "Served" },
  ],
}

export function OrderLiveTracker({
  orderNumber,
  fulfilment,
  initialStatus,
  initialEvents,
  accessToken,
  whatsappUrl,
}: OrderLiveTrackerProps) {
  const router = useRouter()
  const [status, setStatus] = React.useState(initialStatus)
  const [events, setEvents] =
    React.useState<OrderTimelineEvent[]>(initialEvents)
  const [liveConnected, setLiveConnected] = React.useState(false)

  React.useEffect(() => {
    const qs = accessToken ? `?token=${encodeURIComponent(accessToken)}` : ""
    const source = new EventSource(
      `/api/orders/${encodeURIComponent(orderNumber)}/stream${qs}`
    )

    source.onopen = () => setLiveConnected(true)
    source.onerror = () => setLiveConnected(false)
    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as {
          status?: string
          events?: OrderTimelineEvent[]
        }
        if (data.status && data.status !== status) {
          setStatus(data.status)
          router.refresh()
        }
        if (Array.isArray(data.events)) {
          setEvents(data.events)
        }
      } catch {
        // Ignore malformed SSE frame
      }
    }

    return () => {
      source.close()
    }
  }, [orderNumber, accessToken, status, router])

  const steps = STEPS_BY_FULFILMENT[fulfilment] ?? STEPS_BY_FULFILMENT.pickup!
  const currentStepIndex = steps.findIndex((s) => s.key === status)
  const isTerminalCancel = status === "cancelled" || status === "refunded"

  return (
    <section className="space-y-fib-3u rounded-lg border border-border bg-card p-fib-3u shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-fib-2u">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-block size-2.5 rounded-full",
              liveConnected ? "bg-green-700" : "bg-yellow-600"
            )}
          />
          <h2 className="text-fib-21 font-bold">Live Order Progress</h2>
        </div>

        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-fib-3u font-display text-xs font-bold text-ink hover:bg-muted"
          >
            <MessageCircle className="size-4 text-green-700" />
            WhatsApp support
          </a>
        )}
      </div>

      {!isTerminalCancel && (
        <ol className="grid gap-fib-2u sm:grid-cols-4 lg:grid-cols-5">
          {steps.map((step, idx) => {
            const done = currentStepIndex >= idx
            const active = currentStepIndex === idx
            return (
              <li
                key={step.key}
                className={cn(
                  "flex items-center gap-2 rounded-lg border p-fib-2u text-sm transition-colors",
                  done
                    ? "border-green-700/40 bg-green-700/10 font-bold text-green-950"
                    : "border-border bg-background text-muted-foreground",
                  active && "ring-2 ring-yellow-500"
                )}
              >
                {done ? (
                  <CheckCircle2 className="size-4 shrink-0 text-green-700" />
                ) : (
                  <Clock className="size-4 shrink-0" />
                )}
                <span>{step.label}</span>
              </li>
            )
          })}
        </ol>
      )}

      {events.length > 0 && (
        <ul className="space-y-1 border-t border-border pt-fib-2u text-fib-13 text-muted-foreground">
          {events.map((ev) => (
            <li key={ev.id} className="flex flex-wrap justify-between gap-2">
              <span>
                <strong className="text-foreground">
                  {ev.toStatus.replaceAll("_", " ")}
                </strong>
                {ev.reason ? ` — ${ev.reason}` : ""}
              </span>
              <span>
                {new Date(ev.createdAt).toLocaleTimeString("en-NG", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
