import Image from "next/image"
import Link from "next/link"
import { Search, UtensilsCrossed } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import type { MenuItemListEntry } from "@workspace/db/queries/menu"
import { MobileFilterSheet } from "@/components/menu/mobile-filter-sheet"
import { SpiceMeter } from "@/components/menu/spice-meter"
import { formatNairaFromKobo } from "@/lib/format"

const PAGE_SIZE = 30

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

export function MenuBrowser({
  categories,
  tags,
  items,
  activeCategorySlug,
  searchQuery,
  activeTagSlugs,
  availableOnly,
  currentPage = 1,
}: {
  categories: CategoryItem[]
  tags: TagItem[]
  items: MenuItemListEntry[]
  activeCategorySlug?: string
  searchQuery?: string
  activeTagSlugs: string[]
  availableOnly: boolean
  currentPage?: number
}) {
  const buildHref = (
    categorySlug: string | undefined,
    overrides?: { toggleTag?: string; page?: number }
  ) => {
    const base = categorySlug ? `/menu/${categorySlug}` : "/menu"
    const params = new URLSearchParams()
    if (searchQuery) params.set("q", searchQuery)
    if (availableOnly) params.set("available", "1")

    const nextTags = overrides?.toggleTag
      ? activeTagSlugs.includes(overrides.toggleTag)
        ? activeTagSlugs.filter((t) => t !== overrides.toggleTag)
        : [...activeTagSlugs, overrides.toggleTag]
      : activeTagSlugs

    for (const t of nextTags) {
      params.append("tag", t)
    }
    if (overrides?.page && overrides.page > 1) {
      params.set("page", String(overrides.page))
    }
    const qs = params.toString()
    return qs ? `${base}?${qs}` : base
  }

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
  const safePage = Math.min(Math.max(1, currentPage), totalPages)
  const startIdx = (safePage - 1) * PAGE_SIZE
  const pagedItems = items.slice(startIdx, startIdx + PAGE_SIZE)
  const activeCategory = categories.find((c) => c.slug === activeCategorySlug)

  return (
    <div className="mx-auto max-w-[1360px] px-fib-2u py-fib-5u lg:px-fib-3u lg:py-fib-8u">
      <div className="flex flex-col gap-fib-5u lg:flex-row lg:items-start">
        {/* Desktop fixed/sticky side filter bar */}
        <aside
          aria-label="Menu filters"
          className="enter-from-top hidden w-64 shrink-0 space-y-fib-3u rounded-lg border border-line/70 bg-sun-50 p-fib-3u shadow-card lg:sticky lg:top-20 lg:block dark:border-green-700/40 dark:bg-card"
        >
          <div>
            <h2 className="text-fib-13 font-bold tracking-wider text-muted-foreground uppercase">
              Categories
            </h2>
            <nav aria-label="Menu categories" className="mt-fib-1u space-y-1">
              <Link
                href={buildHref(undefined)}
                className={cn(
                  "flex min-h-11 items-center justify-between rounded-md px-fib-2u text-fib-13 font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
                  !activeCategorySlug
                    ? "bg-green-700 text-white"
                    : "text-foreground hover:bg-sun-200 dark:hover:bg-green-700/30"
                )}
              >
                <span>All Dishes</span>
                <span className="opacity-80">
                  {categories.reduce((sum, c) => sum + c.itemCount, 0)}
                </span>
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={buildHref(cat.slug)}
                  className={cn(
                    "flex min-h-11 items-center justify-between rounded-md px-fib-2u text-fib-13 font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
                    activeCategorySlug === cat.slug
                      ? "bg-green-700 text-white"
                      : "text-foreground hover:bg-sun-200 dark:hover:bg-green-700/30"
                  )}
                >
                  <span>{cat.name}</span>
                  <span className="opacity-80">{cat.itemCount}</span>
                </Link>
              ))}
            </nav>
          </div>

          <div className="border-t border-line pt-fib-2u dark:border-green-700/40">
            <h2 className="text-fib-13 font-bold tracking-wider text-muted-foreground uppercase">
              Dietary &amp; Tags
            </h2>
            <div className="mt-fib-1u flex flex-wrap gap-1.5">
              {tags.map((tag) => {
                const active = activeTagSlugs.includes(tag.slug)
                return (
                  <Link
                    key={tag.id}
                    href={buildHref(activeCategorySlug, { toggleTag: tag.slug })}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex min-h-9 items-center rounded-full border px-fib-2u text-[0.75rem] font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
                      active
                        ? "border-green-700 bg-green-700 text-white"
                        : "border-line bg-sun-100 text-foreground hover:bg-sun-200 dark:border-green-700/40 dark:bg-green-950"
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
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-line bg-sun-100 text-fib-13 font-bold text-green-700 hover:bg-sun-200 dark:border-green-700/40 dark:text-yellow-500"
            >
              Clear filters
            </Link>
          )}
        </aside>

        {/* Main menu column */}
        <div className="min-w-0 flex-1 space-y-fib-3u">
          {/* Compact header + search */}
          <div className="flex flex-col gap-fib-2u sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-fib-13 font-bold tracking-wider text-green-700 uppercase dark:text-yellow-500">
                Menu
              </p>
              <h1 className="mt-0.5 text-fib-34 font-bold text-ink dark:text-sun-100">
                {activeCategory ? activeCategory.name : "All Nigerian Dishes"}
              </h1>
              <p className="text-fib-13 text-muted-foreground">
                Showing {pagedItems.length} of {items.length} dishes
              </p>
            </div>

            <form
              action={activeCategorySlug ? `/menu/${activeCategorySlug}` : "/menu"}
              method="get"
              className="flex w-full gap-fib-1u sm:max-w-xs"
            >
              {activeTagSlugs.map((t) => (
                <input key={t} type="hidden" name="tag" value={t} />
              ))}
              {availableOnly && (
                <input type="hidden" name="available" value="1" />
              )}
              <label htmlFor="menu-search" className="sr-only">
                Search dishes
              </label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-fib-2u size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="menu-search"
                  name="q"
                  defaultValue={searchQuery}
                  placeholder="Search jollof, suya..."
                  className="pl-fib-5u"
                />
              </div>
              <Button type="submit" variant="secondary">
                Go
              </Button>
            </form>
          </div>

          {/* Dish grid: 2 columns on mobile, 3 tablet, 4 desktop */}
          {pagedItems.length === 0 ? (
            <div className="rounded-lg border border-border bg-card p-fib-8u text-center">
              <UtensilsCrossed className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-fib-2u text-fib-21 font-bold">No dishes found</p>
              <p className="mt-fib-1u text-base text-muted-foreground">
                Try clearing your search or dietary filters.
              </p>
              <Link
                href="/menu"
                className="mt-fib-3u inline-flex min-h-11 items-center rounded-full bg-yellow-500 px-fib-3u font-display text-sm font-bold text-ink hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                View all dishes
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-fib-2u md:grid-cols-3 xl:grid-cols-4">
              {pagedItems.map((item, idx) => {
                const primaryImage = item.images[0]
                const isPricePending = !item.isAvailable && item.priceKobo === 0

                return (
                  <li
                    key={item.id}
                    className="card-drop-in"
                    style={{
                      animationDelay: `${Math.min(idx, 11) * 105 + 320}ms`,
                    }}
                  >
                    <Link
                      href={`/dish/${item.slug}`}
                      className="group flex h-full flex-col justify-between rounded-lg border border-line/70 bg-sun-50 p-fib-2u shadow-card transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-warm-md focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none dark:border-green-700/40 dark:bg-card"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-1">
                          <h2 className="line-clamp-1 font-display text-sm font-bold text-foreground sm:text-base">
                            {item.name}
                          </h2>
                          <SpiceMeter
                            level={item.spiceLevel}
                            className="mt-0.5 shrink-0"
                          />
                        </div>

                        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-sun-100/80 p-1.5 dark:bg-green-950/60">
                          {primaryImage ? (
                            <Image
                              src={primaryImage.url}
                              alt={primaryImage.alt}
                              fill
                              sizes="(max-width: 640px) 46vw, (max-width: 1280px) 30vw, 240px"
                              className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                            />
                          ) : (
                            <UtensilsCrossed className="size-6 text-ink-soft/40" />
                          )}
                        </div>

                        <p className="line-clamp-1 text-[0.75rem] text-muted-foreground">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-fib-1u flex items-center justify-between gap-1 border-t border-border/70 pt-1.5">
                        <span className="font-display text-[0.75rem] font-bold text-foreground sm:text-fib-13">
                          {isPricePending
                            ? "Price pending"
                            : formatNairaFromKobo(item.priceKobo)}
                        </span>
                        <span className="rounded-full bg-yellow-500 px-2 py-0.5 font-display text-[0.6875rem] font-bold text-ink">
                          View
                        </span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}

          {/* Pagination (30 per page) */}
          {totalPages > 1 && (
            <nav
              aria-label="Menu pagination"
              className="flex items-center justify-center gap-fib-1u pt-fib-3u"
            >
              {safePage > 1 && (
                <Link
                  href={buildHref(activeCategorySlug, { page: safePage - 1 })}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-sun-50 px-fib-3u font-display text-fib-13 font-bold text-ink hover:bg-sun-200"
                >
                  Previous
                </Link>
              )}

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <Link
                  key={page}
                  href={buildHref(activeCategorySlug, { page })}
                  aria-current={page === safePage ? "page" : undefined}
                  className={cn(
                    "inline-flex size-11 min-w-11 items-center justify-center rounded-full font-display text-fib-13 font-bold",
                    page === safePage
                      ? "bg-green-700 text-white"
                      : "border border-line bg-sun-50 text-ink hover:bg-sun-200"
                  )}
                >
                  {page}
                </Link>
              ))}

              {safePage < totalPages && (
                <Link
                  href={buildHref(activeCategorySlug, { page: safePage + 1 })}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-sun-50 px-fib-3u font-display text-fib-13 font-bold text-ink hover:bg-sun-200"
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>

      {/* Mobile bottom filter button & sheet */}
      <MobileFilterSheet
        categories={categories}
        tags={tags}
        activeCategorySlug={activeCategorySlug}
        activeTagSlugs={activeTagSlugs}
        searchQuery={searchQuery}
        availableOnly={availableOnly}
      />
    </div>
  )
}
