"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useToast } from "@workspace/ui/components/toast"
import { cn } from "@workspace/ui/lib/utils"
import { useCart } from "@/components/cart/cart-provider"
import { formatNairaFromKobo } from "@/lib/format"

type ZoneOption = {
  id: string
  name: string
  feeKobo: number
  minOrderKobo: number
  etaMinutes: number
}

type PricedResponse = {
  lines: {
    menuItemId: string
    name: string
    unitPriceKobo: number
    quantity: number
    lineTotalKobo: number
    options: { id: string; name: string }[]
    isAvailable: boolean
  }[]
  subtotalKobo: number
  deliveryFeeKobo: number
  discountKobo: number
  totalKobo: number
  etaMinutes: number
  hasAgeRestrictedItems: boolean
  errors: string[]
}

export function CheckoutClient({
  zones,
  shopStatus,
  initialCustomer,
  initialAddress,
}: {
  zones: ZoneOption[]
  shopStatus: { open: boolean; reason?: string }
  initialCustomer?: {
    name?: string | null
    email?: string | null
    phone?: string | null
  }
  initialAddress?: {
    line1?: string | null
    area?: string | null
    landmark?: string | null
  } | null
}) {
  const router = useRouter()
  const { toast } = useToast()
  const { items } = useCart()

  const [fulfilment, setFulfilment] = React.useState<
    "pickup" | "delivery" | "dine_in"
  >("pickup")
  const [zoneId, setZoneId] = React.useState<string>(zones[0]?.id ?? "")
  const [tableLabel, setTableLabel] = React.useState("")
  const [line1, setLine1] = React.useState(initialAddress?.line1 ?? "")
  const [area, setArea] = React.useState(initialAddress?.area ?? "")
  const [landmark, setLandmark] = React.useState(initialAddress?.landmark ?? "")

  const [guestName, setGuestName] = React.useState(initialCustomer?.name ?? "")
  const [guestEmail, setGuestEmail] = React.useState(
    initialCustomer?.email ?? ""
  )
  const [guestPhone, setGuestPhone] = React.useState(
    initialCustomer?.phone ?? ""
  )
  const [promoInput, setPromoInput] = React.useState("")
  const [appliedPromo, setAppliedPromo] = React.useState<string | null>(null)
  const [note, setNote] = React.useState("")
  const [ageConfirmed, setAgeConfirmed] = React.useState(false)

  const [priced, setPriced] = React.useState<PricedResponse | null>(null)
  const [pricingLoading, setPricingLoading] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [submitError, setSubmitError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (items.length === 0) return
    const controller = new AbortController()
    let cancelled = false

    const load = async () => {
      await Promise.resolve()
      if (cancelled) return
      setPricingLoading(true)
      try {
        const res = await fetch("/api/cart/price", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            items: items.map((i) => ({
              menuItemId: i.menuItemId,
              optionIds: i.optionIds,
              quantity: i.quantity,
              note: i.note,
            })),
            fulfilment,
            deliveryZoneId: fulfilment === "delivery" ? zoneId || null : null,
            promoCode: appliedPromo,
          }),
        })
        if (!cancelled && res.ok) {
          const data = (await res.json()) as PricedResponse
          setPriced(data)
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return
      } finally {
        if (!cancelled) {
          setPricingLoading(false)
        }
      }
    }

    void load()
    return () => {
      cancelled = true
      controller.abort()
    }
  }, [items, fulfilment, zoneId, appliedPromo])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)
    if (items.length === 0) return

    setSubmitting(true)
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            menuItemId: i.menuItemId,
            optionIds: i.optionIds,
            quantity: i.quantity,
            note: i.note,
          })),
          fulfilment,
          tableLabel: fulfilment === "dine_in" ? tableLabel : null,
          deliveryZoneId: fulfilment === "delivery" ? zoneId : null,
          address:
            fulfilment === "delivery" ? { line1, area, landmark } : null,
          guestName,
          guestEmail,
          guestPhone,
          promoCode: appliedPromo,
          note: note || null,
          ageConfirmed,
        }),
      })

      const data = (await res.json()) as {
        orderNumber?: string
        orderUrl?: string
        error?: string
      }
      if (!res.ok || !data.orderNumber) {
        setSubmitError(data.error ?? "Could not place order.")
        return
      }

      toast({
        title: `Order ${data.orderNumber} ready for payment`,
        description: "Your cart stays saved until payment is confirmed.",
        tone: "success",
      })
      router.push(data.orderUrl ?? `/order/${data.orderNumber}`)
    } catch {
      setSubmitError("Network error while placing order. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-fib-8u text-center">
        <h2 className="text-fib-21 font-bold">Your cart is empty</h2>
        <p className="mt-fib-1u text-base text-muted-foreground">
          Add dishes from the menu before checking out.
        </p>
        <Link
          href="/menu"
          className="mt-fib-3u inline-flex min-h-11 items-center rounded-full bg-yellow-500 px-fib-5u font-display text-sm font-bold text-ink hover:bg-yellow-600"
        >
          Browse menu
        </Link>
      </div>
    )
  }

  const serverErrors = priced?.errors ?? []
  const canSubmit =
    shopStatus.open &&
    !submitting &&
    !pricingLoading &&
    serverErrors.length === 0 &&
    (!priced?.hasAgeRestrictedItems || ageConfirmed)

  return (
    <form onSubmit={handleSubmit} className="grid gap-fib-5u lg:grid-cols-[1fr_380px]">
      <div className="space-y-fib-5u">
        {!shopStatus.open && (
          <div
            role="alert"
            className="rounded-md border border-danger bg-danger/10 p-fib-3u text-sm font-semibold text-danger"
          >
            {shopStatus.reason}
          </div>
        )}

        {/* Section 1: Fulfilment */}
        <section className="space-y-fib-2u rounded-lg border border-border bg-card p-fib-3u shadow-card">
          <h2 className="text-fib-21 font-bold">1. Fulfilment</h2>
          <div className="grid grid-cols-3 gap-fib-1u">
            {(
              [
                { id: "pickup", label: "Pickup" },
                { id: "delivery", label: "Delivery" },
                { id: "dine_in", label: "Dine-in" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={fulfilment === opt.id}
                onClick={() => setFulfilment(opt.id)}
                className={cn(
                  "min-h-11 cursor-pointer rounded-md border font-display text-sm font-bold transition-colors",
                  fulfilment === opt.id
                    ? "border-green-700 bg-green-700 text-white"
                    : "border-line bg-sun-50 text-ink hover:bg-sun-200 dark:border-green-700/40 dark:bg-green-950 dark:text-sun-100"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {fulfilment === "delivery" && (
            <div className="space-y-fib-2u pt-fib-1u">
              <div>
                <label
                  htmlFor="delivery-zone"
                  className="block text-fib-13 font-semibold"
                >
                  Delivery zone
                </label>
                <select
                  id="delivery-zone"
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                  className="mt-1 flex min-h-11 w-full rounded-sm border border-input bg-background px-fib-2u text-base"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} — {formatNairaFromKobo(z.feeKobo)} (Min{" "}
                      {formatNairaFromKobo(z.minOrderKobo)}, ~{z.etaMinutes}{" "}
                      mins)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-fib-2u sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="addr-line1"
                    className="block text-fib-13 font-semibold"
                  >
                    Street address
                  </label>
                  <Input
                    id="addr-line1"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="No. 14 Crescent Road"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label
                    htmlFor="addr-area"
                    className="block text-fib-13 font-semibold"
                  >
                    Area / Estate
                  </label>
                  <Input
                    id="addr-area"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="Wuse II"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="addr-landmark"
                  className="block text-fib-13 font-semibold"
                >
                  Nearest landmark (optional)
                </label>
                <Input
                  id="addr-landmark"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Opposite the green gate"
                  className="mt-1"
                />
              </div>
            </div>
          )}

          {fulfilment === "dine_in" && (
            <div className="pt-fib-1u">
              <label
                htmlFor="table-label"
                className="block text-fib-13 font-semibold"
              >
                Table number
              </label>
              <Input
                id="table-label"
                required
                value={tableLabel}
                onChange={(e) => setTableLabel(e.target.value)}
                placeholder="Table 4"
                className="mt-1 max-w-xs"
              />
            </div>
          )}
        </section>

        {/* Section 2: Guest / Customer details */}
        <section className="space-y-fib-2u rounded-lg border border-border bg-card p-fib-3u shadow-card">
          <h2 className="text-fib-21 font-bold">2. Your Details</h2>
          <div className="grid gap-fib-2u sm:grid-cols-2">
            <div>
              <label
                htmlFor="guest-name"
                className="block text-fib-13 font-semibold"
              >
                Full name
              </label>
              <Input
                id="guest-name"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Chinedu Okafor"
                className="mt-1"
              />
            </div>
            <div>
              <label
                htmlFor="guest-phone"
                className="block text-fib-13 font-semibold"
              >
                Phone number (Nigeria)
              </label>
              <Input
                id="guest-phone"
                type="tel"
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="0803 000 0000"
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="guest-email"
              className="block text-fib-13 font-semibold"
            >
              Email for receipt &amp; tracking
            </label>
            <Input
              id="guest-email"
              type="email"
              required
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1"
            />
          </div>

          <div>
            <label
              htmlFor="order-note"
              className="block text-fib-13 font-semibold"
            >
              Order note (optional)
            </label>
            <Input
              id="order-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Call when outside..."
              className="mt-1"
            />
          </div>
        </section>
      </div>

      {/* Section 3: Review & Pay */}
      <aside className="h-fit space-y-fib-3u rounded-lg border border-border bg-card p-fib-3u shadow-card">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-fib-21 font-bold">3. Review &amp; Pay</h2>
          <Link
            href="/cart"
            className="text-fib-13 font-bold text-green-700 hover:underline"
          >
            Edit cart
          </Link>
        </div>

        <ul className="space-y-fib-1u border-b border-border pb-fib-2u text-fib-13">
          {items.map((item, idx) => {
            const pricedLine = priced?.lines[idx]
            return (
              <li key={item.lineId} className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    href={`/dish/${item.slug}`}
                    className="font-semibold hover:text-green-700 hover:underline"
                  >
                    {item.quantity}x {item.name}
                  </Link>
                  {item.optionLabels.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {item.optionLabels.join(" · ")}
                    </p>
                  )}
                  <Link
                    href={`/dish/${item.slug}`}
                    className="text-xs font-semibold text-green-700 hover:underline"
                  >
                    Edit options
                  </Link>
                </div>
                <span className="shrink-0 font-bold">
                  {formatNairaFromKobo(
                    pricedLine?.lineTotalKobo ??
                      item.unitPriceKobo * item.quantity
                  )}
                </span>
              </li>
            )
          })}
        </ul>

        {/* Promo code */}
        <div className="flex gap-fib-1u">
          <Input
            aria-label="Promo code"
            placeholder="Promo code"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => setAppliedPromo(promoInput.trim() || null)}
          >
            Apply
          </Button>
        </div>

        {/* Totals */}
        <dl className="space-y-1 text-fib-13">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="font-semibold">
              {formatNairaFromKobo(priced?.subtotalKobo ?? 0)}
            </dd>
          </div>
          {fulfilment === "delivery" && (
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Delivery fee</dt>
              <dd className="font-semibold">
                {formatNairaFromKobo(priced?.deliveryFeeKobo ?? 0)}
              </dd>
            </div>
          )}
          {(priced?.discountKobo ?? 0) > 0 && (
            <div className="flex justify-between text-green-700">
              <dt>Discount</dt>
              <dd className="font-semibold">
                -{formatNairaFromKobo(priced?.discountKobo ?? 0)}
              </dd>
            </div>
          )}
          <div className="flex justify-between border-t border-border pt-fib-1u text-base font-bold">
            <dt>Total</dt>
            <dd>{formatNairaFromKobo(priced?.totalKobo ?? 0)}</dd>
          </div>
          {priced && (
            <p className="text-[0.75rem] text-muted-foreground">
              Estimated time: ~{priced.etaMinutes} mins
            </p>
          )}
        </dl>

        {priced?.hasAgeRestrictedItems && (
          <label className="flex min-h-11 cursor-pointer items-center gap-fib-1u rounded-sm border border-warn bg-sun-200 p-fib-1u text-fib-13 font-medium">
            <input
              type="checkbox"
              checked={ageConfirmed}
              onChange={(e) => setAgeConfirmed(e.target.checked)}
              className="size-5"
            />
            <span>I confirm I am 18+ years old for alcoholic drinks.</span>
          </label>
        )}

        {(serverErrors.length > 0 || submitError) && (
          <div
            role="alert"
            className="rounded-sm border border-danger bg-danger/10 p-fib-2u text-fib-13 font-medium text-danger"
          >
            {submitError ?? serverErrors[0]}
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          loading={submitting}
          disabled={!canSubmit}
          className="w-full rounded-full"
        >
          Place order • {formatNairaFromKobo(priced?.totalKobo ?? 0)}
        </Button>
      </aside>
    </form>
  )
}
