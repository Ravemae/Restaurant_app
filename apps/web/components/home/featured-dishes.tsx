import Image from "next/image"
import Link from "next/link"
import { ArrowRight, UtensilsCrossed } from "lucide-react"

import type { MenuItemListEntry } from "@workspace/db/queries/menu"
import { SpiceMeter } from "@/components/menu/spice-meter"
import { formatNairaFromKobo } from "@/lib/format"

import { SectionHeadlineReveal } from "./section-reveal.client"

export function FeaturedDishes({ items }: { items: MenuItemListEntry[] }) {
  return (
    <section
      id="menu"
      aria-labelledby="featured-heading"
      className="bg-cream-200 py-fib-21u dark:bg-green-950"
    >
      <div className="mx-auto max-w-[1400px] px-fib-2u lg:px-fib-5u">
        {/* Fibonacci 5:8 split */}
        <div className="fib-grid items-start">
          <div className="col-span-5 space-y-fib-3u lg:col-span-5">
            <SectionHeadlineReveal>
              <p className="text-fib-13 font-semibold tracking-wider text-green-700 uppercase dark:text-yellow-500">
                Featured Dishes
              </p>
              <h2
                id="featured-heading"
                className="mt-fib-1u text-fib-55 font-bold text-green-950 dark:text-cream-100"
              >
                Kitchen Favourites
              </h2>
            </SectionHeadlineReveal>

            <p className="max-w-md text-base text-ink-soft dark:text-cream-200/90">
              Smoky jollof, slow-simmered soups, and charcoal-grilled suya
              prepared fresh to order.
            </p>

            <Link
              href="/menu"
              className="inline-flex min-h-11 items-center gap-fib-1u rounded-md bg-yellow-500 px-fib-3u py-fib-1u font-display text-sm font-bold text-ink shadow-warm-sm transition-colors hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
            >
              Browse all 60 dishes
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <ul className="col-span-5 mt-fib-5u grid gap-fib-3u sm:grid-cols-2 md:col-span-8 lg:col-span-8 lg:mt-0">
            {items.slice(0, 6).map((item) => {
              const primaryImage = item.images[0]
              const isPricePending = !item.isAvailable && item.priceKobo === 0

              return (
                <li key={item.id}>
                  <Link
                    href={`/dish/${item.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-cream-100 shadow-warm-sm transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-warm-md focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none dark:bg-card"
                  >
                    <div className="relative aspect-[8/5] overflow-hidden bg-cream-200 dark:bg-green-950">
                      {primaryImage ? (
                        <Image
                          src={primaryImage.url}
                          alt={primaryImage.alt}
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <UtensilsCrossed className="size-8 text-ink-soft/40" />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-fib-2u p-fib-3u">
                      <div>
                        <div className="flex items-start justify-between gap-fib-1u">
                          <h3 className="text-fib-21 font-bold text-foreground">
                            {item.name}
                          </h3>
                          <SpiceMeter level={item.spiceLevel} className="mt-1 shrink-0" />
                        </div>
                        <p className="mt-fib-1u text-fib-13 text-muted-foreground">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-border pt-fib-2u">
                        <span className="font-display text-base font-bold text-foreground">
                          {isPricePending
                            ? "Price pending"
                            : formatNairaFromKobo(item.priceKobo)}
                        </span>
                        <span className="text-fib-13 font-semibold text-green-700 dark:text-yellow-500">
                          View &rarr;
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
