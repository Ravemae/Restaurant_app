"use client"

import * as React from "react"
import Link from "next/link"
import { SlidersHorizontal, X } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

type CategoryItem = {
  id: string
  slug: string
  name: string
  itemCount: number
}

type TagItem = {
  id: string
  slug: string
  label: string
}

export function MobileFilterSheet({
  categories,
  tags,
  activeCategorySlug,
  activeTagSlugs,
  searchQuery,
  availableOnly,
}: {
  categories: CategoryItem[]
  tags: TagItem[]
  activeCategorySlug?: string
  activeTagSlugs: string[]
  searchQuery?: string
  availableOnly: boolean
}) {
  const [open, setOpen] = React.useState(false)

  const buildHref = (
    categorySlug: string | undefined,
    toggleTag?: string
  ) => {
    const base = categorySlug ? `/menu/${categorySlug}` : "/menu"
    const params = new URLSearchParams()
    if (searchQuery) params.set("q", searchQuery)
    if (availableOnly) params.set("available", "1")

    const nextTags = toggleTag
      ? activeTagSlugs.includes(toggleTag)
        ? activeTagSlugs.filter((t) => t !== toggleTag)
        : [...activeTagSlugs, toggleTag]
      : activeTagSlugs

    for (const t of nextTags) params.append("tag", t)
    const qs = params.toString()
    return qs ? `${base}?${qs}` : base
  }

  const activeFilterCount =
    activeTagSlugs.length + (activeCategorySlug ? 1 : 0)

  return (
    <div className="lg:hidden">
      {/* Floating bottom filter button above MobileBottomNav */}
      <div className="fixed right-fib-2u bottom-16 z-30">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-fib-1u rounded-full bg-green-700 px-fib-3u font-display text-fib-13 font-bold text-white shadow-warm-md hover:bg-green-950 focus-visible:ring-3 focus-visible:ring-yellow-500 focus-visible:outline-none"
        >
          <SlidersHorizontal className="size-4" />
          <span>Filter</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-yellow-500 text-[0.6875rem] font-bold text-ink">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Bottom sheet */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-green-950/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Menu filters"
        >
          <div
            className="fixed inset-0"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 max-h-[82svh] w-full overflow-y-auto rounded-t-lg border-t border-line bg-sun-100 p-fib-3u text-ink shadow-warm-md dark:border-green-700/40 dark:bg-green-950 dark:text-sun-100">
            <div className="flex items-center justify-between border-b border-line pb-fib-2u dark:border-green-700/40">
              <h2 className="text-fib-21 font-bold">Filter Menu</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close filters"
                className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-full hover:bg-sun-200 dark:hover:bg-green-700/30"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-fib-3u space-y-fib-3u">
              <div>
                <h3 className="text-fib-13 font-bold tracking-wider text-muted-foreground uppercase">
                  Categories
                </h3>
                <div className="mt-fib-1u flex flex-wrap gap-fib-1u">
                  <Link
                    href={buildHref(undefined)}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-full px-fib-2u text-fib-13 font-semibold",
                      !activeCategorySlug
                        ? "bg-green-700 text-white"
                        : "border border-line bg-sun-50 text-ink dark:border-green-700/40 dark:bg-card dark:text-sun-100"
                    )}
                  >
                    All ({categories.reduce((s, c) => s + c.itemCount, 0)})
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={buildHref(cat.slug)}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "inline-flex min-h-11 items-center rounded-full px-fib-2u text-fib-13 font-semibold",
                        activeCategorySlug === cat.slug
                          ? "bg-green-700 text-white"
                          : "border border-line bg-sun-50 text-ink dark:border-green-700/40 dark:bg-card dark:text-sun-100"
                      )}
                    >
                      {cat.name} ({cat.itemCount})
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-fib-13 font-bold tracking-wider text-muted-foreground uppercase">
                  Dietary &amp; Spice
                </h3>
                <div className="mt-fib-1u flex flex-wrap gap-fib-1u">
                  {tags.map((tag) => {
                    const active = activeTagSlugs.includes(tag.slug)
                    return (
                      <Link
                        key={tag.id}
                        href={buildHref(activeCategorySlug, tag.slug)}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "inline-flex min-h-11 items-center rounded-full border px-fib-2u text-fib-13 font-medium",
                          active
                            ? "border-green-700 bg-green-700 text-white"
                            : "border-line bg-sun-50 text-ink dark:border-green-700/40 dark:bg-card dark:text-sun-100"
                        )}
                      >
                        {tag.label}
                      </Link>
                    )
                  })}
                </div>
              </div>

              {(activeTagSlugs.length > 0 || activeCategorySlug || searchQuery) && (
                <Link
                  href="/menu"
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-line bg-sun-50 font-display text-sm font-bold text-ink"
                >
                  Clear all filters
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
