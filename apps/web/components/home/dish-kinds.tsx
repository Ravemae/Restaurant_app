"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { CategoryIsocon } from "@workspace/ui/icons/isocons"
import { getDishCutout } from "@/lib/assets"

type CategoryChip = {
  id: string
  slug: string
  name: string
  iconKey: string
  itemCount: number
}

const CATEGORY_PREVIEW_DISH: Record<string, string> = {
  staples: "jollof-rice",
  swallows: "pounded-yam-egusi",
  soups: "efo-riro",
  grills: "suya",
  snacks: "puff-puff",
  sides: "fried-plantain",
  drinks: "zobo",
  desserts: "banana-cake",
}

export function DishKinds({ categories }: { categories: CategoryChip[] }) {
  const scrollerRef = React.useRef<HTMLDivElement>(null)

  const scrollBy = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 280, behavior: "smooth" })
  }

  return (
    <section
      id="dish-kinds"
      aria-labelledby="dish-kinds-heading"
      className="bg-sun-100 py-fib-8u dark:bg-green-950"
    >
      <div className="mx-auto max-w-[1240px] px-fib-2u lg:px-fib-3u">
        <div className="flex flex-wrap items-end justify-between gap-fib-2u">
          <div>
            <p className="text-fib-13 font-bold tracking-wider text-green-700 uppercase dark:text-yellow-500">
              Categories
            </p>
            <h2
              id="dish-kinds-heading"
              className="mt-fib-1u text-fib-55 font-bold text-ink dark:text-sun-100"
            >
              Dish{" "}
              <span className="font-script-accent text-yellow-800 dark:text-yellow-500">
                kinds
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-fib-1u">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Scroll categories left"
              className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-line bg-sun-50 text-ink hover:bg-sun-200 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none dark:border-green-700/40 dark:bg-green-950 dark:text-sun-100"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="Scroll categories right"
              className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-line bg-sun-50 text-ink hover:bg-sun-200 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none dark:border-green-700/40 dark:bg-green-950 dark:text-sun-100"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="ch-no-scrollbar mt-fib-5u flex snap-x snap-mandatory gap-fib-3u overflow-x-auto pb-fib-1u"
        >
          {categories.map((cat) => {
            const dishSlug = CATEGORY_PREVIEW_DISH[cat.slug] ?? "jollof-rice"
            const asset = getDishCutout(dishSlug)

            return (
              <Link
                key={cat.id}
                href={`/menu/${cat.slug}`}
                className="group flex min-w-[144px] snap-start flex-col items-center gap-fib-2u rounded-lg p-fib-2u text-center transition-colors hover:bg-sun-200 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none dark:hover:bg-green-700/30"
              >
                <div className="relative flex size-28 items-center justify-center rounded-full border border-line bg-sun-50 p-2 shadow-warm-sm transition-transform group-hover:-translate-y-1 motion-reduce:transition-none dark:border-green-700/40 dark:bg-green-950">
                  {asset ? (
                    <Image
                      src={asset.file}
                      alt={asset.alt}
                      width={96}
                      height={96}
                      className="cutout-shadow size-24 object-contain"
                    />
                  ) : (
                    <CategoryIsocon iconKey={cat.iconKey} size={55} />
                  )}
                </div>
                <div>
                  <p className="font-display text-base font-bold text-ink dark:text-sun-100">
                    {cat.name}
                  </p>
                  <p className="text-fib-13 text-ink-soft dark:text-sun-200/80">
                    {cat.itemCount} {cat.itemCount === 1 ? "dish" : "dishes"}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
