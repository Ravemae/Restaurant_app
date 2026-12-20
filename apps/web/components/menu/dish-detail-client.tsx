"use client"

import * as React from "react"
import { Minus, Plus } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import type { DishDetail } from "@workspace/db/queries/menu"
import { useCart } from "@/components/cart/cart-provider"
import { formatNairaFromKobo } from "@/lib/format"

const OPTIONAL_PACK_SIZES = [
  { id: "regular", label: "Regular", description: "Standard portion" },
  { id: "medium", label: "Medium Pack", description: "Extra generous pack" },
  { id: "large", label: "Large Pack", description: "Sharing / big appetite" },
] as const

export function DishDetailClient({ dish }: { dish: DishDetail }) {
  const { addItem } = useCart()
  const [quantity, setQuantity] = React.useState(1)
  const [selected, setSelected] = React.useState<Record<string, string[]>>({})
  const [packSize, setPackSize] = React.useState<"regular" | "medium" | "large">("regular")
  const [note, setNote] = React.useState("")

  const hasDbPackSizeGroup = dish.optionGroups.some(({ optionGroup }) =>
    /pack|size|portion/i.test(optionGroup.name)
  )

  const toggleOption = (
    groupId: string,
    optionId: string,
    maxSelect: number
  ) => {
    setSelected((prev) => {
      const current = prev[groupId] ?? []
      if (current.includes(optionId)) {
        return {
          ...prev,
          [groupId]: current.filter((id) => id !== optionId),
        }
      }
      if (maxSelect === 1) {
        return { ...prev, [groupId]: [optionId] }
      }
      if (current.length >= maxSelect) {
        return prev
      }
      return { ...prev, [groupId]: [...current, optionId] }
    })
  }

  const allRequirementsMet = dish.optionGroups.every(({ optionGroup }) => {
    const count = (selected[optionGroup.id] ?? []).length
    return count >= optionGroup.minSelect && count <= optionGroup.maxSelect
  })

  const selectedOptions = dish.optionGroups.flatMap(({ optionGroup }) => {
    const chosen = new Set(selected[optionGroup.id] ?? [])
    return optionGroup.options.filter((opt) => chosen.has(opt.id))
  })

  const optionsDeltaKobo = selectedOptions.reduce(
    (sum, opt) => sum + opt.priceDeltaKobo,
    0
  )

  const unitTotalKobo = dish.priceKobo + optionsDeltaKobo
  const lineTotalKobo = unitTotalKobo * quantity
  const isPricePending = !dish.isAvailable && dish.priceKobo === 0

  const handleAdd = () => {
    if (!dish.isAvailable || !allRequirementsMet) return
    const packObj =
      !hasDbPackSizeGroup && packSize !== "regular"
        ? OPTIONAL_PACK_SIZES.find((p) => p.id === packSize)
        : undefined
    const optionLabels = [
      ...(packObj ? [packObj.label] : []),
      ...selectedOptions.map((o) => o.name),
    ]
    const mergedNote = [
      packObj ? `Pack: ${packObj.label}` : "",
      note.trim(),
    ]
      .filter(Boolean)
      .join(" · ")

    addItem(
      {
        menuItemId: dish.id,
        slug: dish.slug,
        name: dish.name,
        optionIds: selectedOptions.map((o) => o.id),
        optionLabels,
        unitPriceKobo: unitTotalKobo,
        imageFile: dish.images[0]?.url,
        note: mergedNote || undefined,
      },
      quantity
    )
  }

  return (
    <div className="space-y-fib-3u">
      {!hasDbPackSizeGroup && (
        <fieldset className="space-y-fib-1u rounded-md border border-border bg-card p-fib-2u">
          <legend className="px-fib-1u font-display text-sm font-bold text-foreground">
            Pack size{" "}
            <span className="font-normal text-muted-foreground">(Optional)</span>
          </legend>
          <div className="grid gap-fib-1u sm:grid-cols-3">
            {OPTIONAL_PACK_SIZES.map((pack) => {
              const active = packSize === pack.id
              return (
                <button
                  key={pack.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPackSize(pack.id)}
                  className={cn(
                    "flex min-h-14 cursor-pointer flex-col items-start justify-center rounded-md border px-fib-2u py-2 text-left transition-all focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
                    active
                      ? "border-green-700 bg-green-700 text-white shadow-warm-sm"
                      : "border-border bg-background text-foreground hover:bg-sun-200/70"
                  )}
                >
                  <span className="font-display text-sm font-bold">
                    {pack.label}
                  </span>
                  <span
                    className={cn(
                      "text-xs",
                      active ? "text-white/85" : "text-muted-foreground"
                    )}
                  >
                    {pack.description}
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>
      )}
      {dish.optionGroups.map(({ optionGroup }) => {
        const chosen = selected[optionGroup.id] ?? []
        const isRequired = optionGroup.minSelect > 0

        return (
          <fieldset
            key={optionGroup.id}
            className="space-y-fib-1u rounded-md border border-border bg-card p-fib-2u"
          >
            <legend className="px-fib-1u font-display text-sm font-bold text-foreground">
              {optionGroup.name}{" "}
              <span className="font-normal text-muted-foreground">
                (
                {isRequired
                  ? `Required, min ${optionGroup.minSelect}`
                  : "Optional"}
                {optionGroup.maxSelect > 1
                  ? `, up to ${optionGroup.maxSelect}`
                  : ""}
                )
              </span>
            </legend>

            <div className="flex flex-wrap gap-fib-1u">
              {optionGroup.options.map((opt) => {
                const isSelected = chosen.includes(opt.id)
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!opt.isAvailable}
                    aria-pressed={isSelected}
                    onClick={() =>
                      toggleOption(
                        optionGroup.id,
                        opt.id,
                        optionGroup.maxSelect
                      )
                    }
                    className={cn(
                      "inline-flex min-h-11 cursor-pointer items-center gap-fib-1u rounded-sm border px-fib-2u text-fib-13 font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
                      isSelected
                        ? "border-green-700 bg-green-700 text-white"
                        : "border-border bg-background text-foreground hover:bg-cream-200 dark:hover:bg-green-700/30"
                    )}
                  >
                    <span>{opt.name}</span>
                    {opt.priceDeltaKobo > 0 && (
                      <span className="opacity-85">
                        +{formatNairaFromKobo(opt.priceDeltaKobo)}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )
      })}

      <div className="space-y-fib-1u">
        <label htmlFor="dish-note" className="block text-fib-13 font-medium">
          Kitchen note (optional)
        </label>
        <Input
          id="dish-note"
          placeholder="No onions, extra pepper on the side..."
          value={note}
          maxLength={240}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {/* Sticky / Fixed Quantity + Add CTA */}
      <div className="sticky bottom-16 z-30 flex flex-wrap items-center gap-fib-2u rounded-xl border border-border bg-card/95 p-fib-2u shadow-card backdrop-blur lg:bottom-4">
        <div
          className="inline-flex items-center rounded-md border border-border bg-background"
          role="group"
          aria-label="Quantity"
        >
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1 || !dish.isAvailable}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-l-md text-foreground hover:bg-card focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="size-4" />
          </button>
          <span
            aria-live="polite"
            className="min-w-10 text-center font-display text-base font-bold"
          >
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={quantity >= 50 || !dish.isAvailable}
            onClick={() => setQuantity((q) => Math.min(50, q + 1))}
            className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-r-md text-foreground hover:bg-card focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <Button
          type="button"
          size="lg"
          disabled={!dish.isAvailable || !allRequirementsMet}
          onClick={handleAdd}
          className="flex-1 rounded-full"
        >
          {!dish.isAvailable
            ? isPricePending
              ? "Currently unavailable — Price pending"
              : "Currently unavailable"
            : !allRequirementsMet
              ? "Select required options"
              : `Add to cart • ${formatNairaFromKobo(lineTotalKobo)}`}
        </Button>
      </div>
    </div>
  )
}
