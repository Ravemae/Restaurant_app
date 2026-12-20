"use client"

import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, Trash2 } from "lucide-react"

import { IsoconCart } from "@workspace/ui/icons/isocons"
import { useCart } from "@/components/cart/cart-provider"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { formatNairaFromKobo } from "@/lib/format"

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotalKobo, totalCount } =
    useCart()

  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[70svh] max-w-[1240px] px-fib-2u py-fib-8u lg:px-fib-3u">
        <h1 className="text-fib-55 font-bold">Your Cart ({totalCount})</h1>

        {items.length === 0 ? (
          <div className="mt-fib-5u flex flex-col items-center justify-center gap-fib-2u rounded-lg border border-border bg-card p-fib-8u text-center">
            <IsoconCart size={89} />
            <p className="text-fib-21 font-bold">Your cart is empty</p>
            <p className="max-w-sm text-base text-muted-foreground">
              Browse the menu to add Nigerian staples, soups, swallows, grills,
              and drinks.
            </p>
            <Link
              href="/menu"
              className="mt-fib-1u inline-flex min-h-11 items-center rounded-full bg-yellow-500 px-fib-5u font-display text-sm font-bold text-ink hover:bg-yellow-600"
            >
              Browse menu
            </Link>
          </div>
        ) : (
          <div className="mt-fib-5u grid gap-fib-5u lg:grid-cols-[1fr_360px]">
            <ul className="space-y-fib-2u">
              {items.map((item) => (
                <li
                  key={item.lineId}
                  className="flex flex-wrap items-center justify-between gap-fib-2u rounded-lg border border-border bg-card p-fib-3u"
                >
                  <div className="flex items-center gap-fib-2u">
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-sm bg-sun-200">
                      {item.imageFile ? (
                        <Image
                          src={item.imageFile}
                          alt={item.name}
                          fill
                          sizes="64px"
                          className="object-contain p-1"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center">
                          <IsoconCart size={34} />
                        </div>
                      )}
                    </div>
                    <div>
                      <Link
                        href={`/dish/${item.slug}`}
                        className="font-display text-base font-bold hover:underline"
                      >
                        {item.name}
                      </Link>
                      {item.optionLabels.length > 0 && (
                        <p className="text-fib-13 text-muted-foreground">
                          {item.optionLabels.join(" · ")}
                        </p>
                      )}
                      {item.note && (
                        <p className="text-fib-13 text-muted-foreground">
                          Note: {item.note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-fib-2u">
                    <div className="inline-flex items-center rounded-md border border-border bg-background">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        onClick={() =>
                          updateQuantity(item.lineId, item.quantity - 1)
                        }
                        className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center"
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="min-w-8 text-center font-display text-sm font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name} quantity`}
                        onClick={() =>
                          updateQuantity(item.lineId, item.quantity + 1)
                        }
                        className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>

                    <span className="min-w-24 text-right font-display text-base font-bold">
                      {item.unitPriceKobo === 0
                        ? "Price pending"
                        : formatNairaFromKobo(
                            item.unitPriceKobo * item.quantity
                          )}
                    </span>

                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeItem(item.lineId)}
                      className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-sm text-danger hover:bg-danger/10"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="h-fit space-y-fib-3u rounded-lg border border-border bg-card p-fib-3u shadow-card">
              <h2 className="text-fib-21 font-bold">Summary</h2>
              <div className="flex items-center justify-between border-t border-border pt-fib-2u text-base font-bold">
                <span>Subtotal</span>
                <span>
                  {subtotalKobo === 0
                    ? "Price pending"
                    : formatNairaFromKobo(subtotalKobo)}
                </span>
              </div>
              <p className="text-fib-13 text-muted-foreground">
                Delivery fees and promo codes are calculated on the server at
                checkout.
              </p>
              <Link
                href="/checkout"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-yellow-500 px-fib-3u font-display text-sm font-bold text-ink shadow-warm-sm hover:bg-yellow-600"
              >
                Proceed to checkout
              </Link>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
