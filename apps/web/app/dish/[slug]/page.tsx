import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Clock, UtensilsCrossed } from "lucide-react"

import {
  formatNairaFromKobo,
  getDishBySlug,
} from "@workspace/db/queries/menu"
import { DishDetailClient } from "@/components/menu/dish-detail-client"
import { SpiceMeter } from "@/components/menu/spice-meter"
import { JsonLd } from "@/components/seo/json-ld"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"

export const dynamic = "force-dynamic"

type Params = Promise<{ slug: string }>

export async function generateMetadata({
  params,
}: {
  params: Params
}): Promise<Metadata> {
  const { slug } = await params
  const dish = await getDishBySlug(slug)
  if (!dish) {
    return { title: "Dish not found" }
  }
  return {
    title: `${dish.name} — Menu`,
    description: dish.description,
  }
}

export default async function DishPage({ params }: { params: Params }) {
  const { slug } = await params
  const dish = await getDishBySlug(slug)
  if (!dish) {
    notFound()
  }

  const primaryImage = dish.images[0]
  const isPricePending = !dish.isAvailable && dish.priceKobo === 0

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MenuItem",
          name: dish.name,
          description: dish.description,
          menuAddOn: undefined,
          image: primaryImage?.url,
          offers:
            dish.priceKobo > 0
              ? {
                  "@type": "Offer",
                  price: (dish.priceKobo / 100).toFixed(2),
                  priceCurrency: "NGN",
                  availability: dish.isAvailable
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock",
                }
              : undefined,
        }}
      />
      <SiteHeader />
      <main id="main-content" className="mx-auto max-w-[1400px] px-fib-2u pt-fib-13u pb-32 lg:px-fib-5u lg:pb-fib-13u">
        <nav
          aria-label="Breadcrumb"
          className="mb-fib-3u flex items-center gap-fib-1u text-fib-13 text-muted-foreground"
        >
          <Link
            href="/menu"
            className="inline-flex min-h-11 items-center hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            Menu
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/menu/${dish.category.slug}`}
            className="inline-flex min-h-11 items-center hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            {dish.category.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-foreground">{dish.name}</span>
        </nav>

        {/* Fibonacci 5:8 split — sticky photo on desktop, scrolling options on right */}
        <div className="fib-grid items-start">
          <div className="col-span-5 overflow-hidden rounded-lg border border-border bg-card shadow-warm-sm md:col-span-8 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
            <div className="relative aspect-[5/4] bg-cream-200 dark:bg-green-950">
              {primaryImage ? (
                <Image
                  src={primaryImage.url}
                  alt={primaryImage.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <UtensilsCrossed className="size-10 text-ink-soft/40" />
                </div>
              )}
            </div>
          </div>

          <div className="col-span-5 space-y-fib-3u md:col-span-8 lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center gap-fib-2u">
                <span className="rounded-sm bg-green-700 px-fib-1u py-0.5 text-fib-13 font-semibold text-white">
                  {dish.category.name}
                </span>
                <SpiceMeter level={dish.spiceLevel} />
                <span className="inline-flex items-center gap-1 text-fib-13 text-muted-foreground">
                  <Clock className="size-3.5" />
                  ~{dish.prepMinutes} mins
                </span>
              </div>

              <h1 className="mt-fib-2u text-fib-55 font-bold text-green-950 dark:text-cream-100">
                {dish.name}
              </h1>

              <p className="mt-fib-1u text-fib-21 font-bold text-foreground">
                {isPricePending
                  ? "Price pending"
                  : formatNairaFromKobo(dish.priceKobo)}
              </p>

              <p className="mt-fib-2u max-w-prose text-base text-muted-foreground">
                {dish.description}
              </p>
            </div>

            {dish.tags.length > 0 && (
              <ul className="flex flex-wrap gap-fib-1u" aria-label="Dietary tags">
                {dish.tags.map(({ tag }) => (
                  <li
                    key={tag.id}
                    className="rounded-sm border border-border bg-card px-fib-1u py-0.5 text-fib-13 font-medium text-foreground"
                  >
                    {tag.label}
                  </li>
                ))}
              </ul>
            )}

            <p className="text-fib-13 text-muted-foreground">
              Allergens: Ask us about allergens.
            </p>

            <DishDetailClient dish={dish} />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
