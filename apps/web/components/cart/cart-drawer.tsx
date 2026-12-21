"use client"

import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, Trash2, X } from "lucide-react"

import { IsoconCart } from "@workspace/ui/icons/isocons"
import { useCart } from "@/components/cart/cart-provider"
import { formatNairaFromKobo } from "@/lib/format"

export function CartDrawer() {
  const {
    items,
    open,
    setOpen,
    updateQuantity,
    removeItem,
    totalCount,
    subtotalKobo,
  } = useCart()

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-green-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Your cart"
    >
      <div
        className="fixed inset-0"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-sun-100 text-ink shadow-warm-md dark:bg-green-950 dark:text-sun-100">
        <div className="flex items-center justify-between border-b border-border px-fib-3u py-fib-2u">
          <h2 className="text-fib-21 font-bold">Your Cart ({totalCount})</h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close cart"
            className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-sm hover:bg-sun-200 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none dark:hover:bg-green-700/30"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-fib-3u py-fib-3u">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-fib-2u text-center">
              <IsoconCart size={89} />
              <p className="text-fib-21 font-bold">Your cart is empty</p>
              <p className="max-w-xs text-fib-13 text-muted-foreground">
                Add jollof rice, swallows, suya, or small chops from the menu.
              </p>
              <Link
                href="/menu"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center rounded-full bg-yellow-500 px-fib-3u font-display text-sm font-bold text-ink hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                Browse menu
              </Link>
            </div>
          ) : (
            <ul className="space-y-fib-2u">
              {items.map((item) => (
                <li
                  key={item.lineId}
                  className="flex flex-col gap-fib-2u rounded-md border border-border bg-card p-fib-2u"
                >
                  <div className="flex items-start gap-fib-2u">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-sm bg-sun-200">
                      {item.imageFile ? (
                        <Image
                          src={item.imageFile}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-contain p-1"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center">
                          <IsoconCart size={34} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <Link
                        href={`/dish/${item.slug}`}
                        onClick={() => setOpen(false)}
                        className="block font-display text-sm font-bold hover:underline"
                      >
                        {item.name}
                      </Link>
                      {item.optionLabels && item.optionLabels.length > 0 && (
                        <p className="text-[0.75rem] leading-snug text-muted-foreground">
                          {item.optionLabels.join(" · ")}
                        </p>
                      )}
                      <p className="font-display text-sm font-bold text-ink dark:text-sun-100">
                        {item.unitPriceKobo === 0
                          ? "Price pending"
                          : formatNairaFromKobo(
                              item.unitPriceKobo * item.quantity
                            )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/60 pt-fib-1u">
                    <Link
                      href={`/dish/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="text-xs font-bold text-green-700 hover:underline dark:text-yellow-500"
                    >
                      Edit options
                    </Link>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        onClick={() =>
                          updateQuantity(item.lineId, item.quantity - 1)
                        }
                        className="inline-flex size-10 min-w-10 cursor-pointer items-center justify-center rounded-sm border border-border hover:bg-sun-200 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        <Minus className="size-3.5" />
                      </button>
                    <span className="min-w-6 text-center font-display text-sm font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.name} quantity`}
                      onClick={() =>
                        updateQuantity(item.lineId, item.quantity + 1)
                      }
                      className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border border-border hover:bg-sun-200 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <Plus className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeItem(item.lineId)}
                      className="inline-flex size-10 min-w-10 cursor-pointer items-center justify-center rounded-sm text-danger hover:bg-danger/10 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <Trash2 className="size-4" />
                    </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-fib-2u border-t border-border bg-card p-fib-3u">
            <div className="flex items-center justify-between text-base font-bold">
              <span>Subtotal</span>
              <span>
                {subtotalKobo === 0
                  ? "Price pending"
                  : formatNairaFromKobo(subtotalKobo)}
              </span>
            </div>
            <p className="text-fib-13 text-muted-foreground">
              Delivery fees and promos are verified on the server at checkout.
            </p>
            <div className="flex gap-fib-1u">
              <Link
                href="/cart"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-line bg-sun-50 px-fib-2u font-display text-sm font-bold text-ink hover:bg-sun-200"
              >
                View cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-yellow-500 px-fib-2u font-display text-sm font-bold text-ink shadow-warm-sm hover:bg-yellow-600"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
