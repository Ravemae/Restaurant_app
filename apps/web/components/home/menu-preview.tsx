"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { IsoconDish } from "@workspace/ui/icons/isocons"
import { cn } from "@workspace/ui/lib/utils"
import type {
  DefaultComboSelection,
  MenuItemListEntry,
} from "@workspace/db/queries/menu"
import { useCart } from "@/components/cart/cart-provider"
import { SpiceMeter } from "@/components/menu/spice-meter"
import { getDishCutout } from "@/lib/assets"
import { formatNairaFromKobo } from "@/lib/format"

type CategoryTab = {
  id: string
  slug: string
  name: string
}

export function MenuPreview({
  categories,
  items,
  defaultCombos = {},
}: {
  categories: CategoryTab[]
  items: MenuItemListEntry[]
  defaultCombos?: Record<string, DefaultComboSelection>
}) {
  const [activeSlug, setActiveSlug] = React.useState<string>("all")
  const { addItem } = useCart()

  const withGeneratedImages = React.useMemo(
    () => items.filter((item) => getDishCutout(item.slug) !== null),
    [items]
  )

  const filtered = React.useMemo(() => {
    const pool =
      activeSlug === "all"
        ? withGeneratedImages
        : withGeneratedImages.filter(
            (item) => item.category.slug === activeSlug
          )
    return pool.slice(0, 8)
  }, [activeSlug, withGeneratedImages])

  const visibleCategories = React.useMemo(
    () =>
      categories.filter((cat) =>
        withGeneratedImages.some((item) => item.category.slug === cat.slug)
      ),
    [categories, withGeneratedImages]
  )

  return (
    <section
      id="menu-preview"
      aria-labelledby="menu-preview-heading"
      className="bg-sun-100 py-fib-13u dark:bg-green-950"
    >
      <div className="mx-auto max-w-[1240px] space-y-fib-5u px-fib-2u lg:px-fib-3u">
        <div className="flex flex-wrap items-end justify-between gap-fib-2u">
          <div>
            <p className="text-fib-13 font-bold tracking-wider text-green-700 uppercase dark:text-yellow-500">
              Menu preview
            </p>
            <h2
              id="menu-preview-heading"
              className="mt-fib-1u text-fib-55 font-bold text-ink dark:text-sun-100"
            >
              Fresh from the{" "}
              <span className="font-script-accent text-yellow-800 dark:text-yellow-500">
                kitchen
              </span>
            </h2>
          </div>

          <Link
            href="/menu"
            className="inline-flex min-h-11 items-center gap-1.5 font-display text-sm font-bold text-green-700 hover:underline focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none dark:text-yellow-500"
          >
            View all {items.length} dishes
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Category tabs */}
        <div
          role="tablist"
          aria-label="Filter menu preview by category"
          className="ch-no-scrollbar flex gap-fib-1u overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSlug === "all"}
            onClick={() => setActiveSlug("all")}
            className={cn(
              "inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full px-fib-3u font-display text-fib-13 font-bold transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
              activeSlug === "all"
                ? "bg-green-700 text-white"
                : "border border-line/80 bg-sun-50 text-ink hover:bg-sun-200 dark:border-green-700/40 dark:bg-card dark:text-sun-100"
            )}
          >
            Featured
          </button>
          {visibleCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeSlug === cat.slug}
              onClick={() => setActiveSlug(cat.slug)}
              className={cn(
                "inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full px-fib-3u font-display text-fib-13 font-bold transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
                activeSlug === cat.slug
                  ? "bg-green-700 text-white"
                  : "border border-line/80 bg-sun-50 text-ink hover:bg-sun-200 dark:border-green-700/40 dark:bg-card dark:text-sun-100"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Memorisely-style image-dominant dish cards */}
        <ul className="grid gap-fib-3u sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => {
            const cutout = getDishCutout(item.slug)
            const isPricePending = !item.isAvailable && item.priceKobo === 0

            return (
              <li
                key={item.id}
                className="group flex flex-col justify-between rounded-lg border border-line/70 bg-sun-50 p-fib-3u shadow-card transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-warm-md motion-reduce:transition-none dark:border-green-700/40 dark:bg-card"
              >
                <Link
                  href={`/dish/${item.slug}`}
                  className="block space-y-fib-2u focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {/* Top: crisp title + 1-line combo subtitle */}
                  <div>
                    <h3 className="text-fib-21 font-bold text-foreground">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-fib-13 text-muted-foreground">
                      {defaultCombos[item.id]?.optionLabels?.length
                        ? `With ${defaultCombos[item.id]!.optionLabels.join(" · ")}`
                        : `${item.category.name} · ~${item.prepMinutes} mins`}
                    </p>
                  </div>

                  {/* Center: dominant 4:3 framed cutout */}
                  <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-sun-100/80 p-fib-2u dark:bg-green-950/60">
                    {cutout ? (
                      <Image
                        src={cutout.file}
                        alt={cutout.alt}
                        width={260}
                        height={200}
                        className="cutout-shadow max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                      />
                    ) : (
                      <IsoconDish size={89} />
                    )}
                  </div>
                </Link>

                {/* Bottom: price/spice left, single pill CTA right */}
                <div className="mt-fib-2u flex items-center justify-between gap-fib-1u">
                  <div className="space-y-0.5">
                    <p className="font-display text-sm font-bold text-foreground">
                      {isPricePending
                        ? "Price pending"
                        : formatNairaFromKobo(
                            item.priceKobo +
                              (defaultCombos[item.id]?.extraKobo ?? 0)
                          )}
                    </p>
                    <SpiceMeter level={item.spiceLevel} />
                  </div>

                  <button
                    type="button"
                    aria-label={`Order ${item.name}`}
                    onClick={() => {
                      const combo = defaultCombos[item.id]
                      addItem({
                        dishId: item.id,
                        menuItemId: item.id,
                        slug: item.slug,
                        name: item.name,
                        optionIds: combo?.optionIds ?? [],
                        optionLabels: combo?.optionLabels ?? [],
                        unitPriceKobo:
                          item.priceKobo + (combo?.extraKobo ?? 0),
                        imageFile: cutout?.file,
                      })
                    }}
                    className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-yellow-500 px-fib-3u font-display text-fib-13 font-bold text-ink shadow-warm-sm transition-colors hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    Order
                  </button>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="pt-fib-2u text-center">
          <Link
            href="/menu"
            className="inline-flex min-h-12 items-center gap-fib-1u rounded-full bg-yellow-500 px-fib-5u font-display text-base font-bold text-ink shadow-warm-sm transition-colors hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            See the full menu
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
