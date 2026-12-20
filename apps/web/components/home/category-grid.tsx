import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { CategoryIsocon } from "@workspace/ui/icons/isocons"

import { SectionHeadlineReveal } from "./section-reveal.client"

type CategoryCard = {
  id: string
  slug: string
  name: string
  iconKey: string
  itemCount: number
}

export function CategoryGrid({ categories }: { categories: CategoryCard[] }) {
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="bg-green-700 py-fib-13u text-white"
    >
      <div className="mx-auto max-w-[1400px] px-fib-2u lg:px-fib-5u">
        <div className="fib-grid items-end">
          <SectionHeadlineReveal className="col-span-5 lg:col-span-8">
            <p className="text-fib-13 font-semibold tracking-wider text-yellow-500 uppercase">
              Categories
            </p>
            <h2
              id="categories-heading"
              className="mt-fib-1u text-fib-55 font-bold text-white"
            >
              Explore by Craving
            </h2>
          </SectionHeadlineReveal>

          <div className="col-span-5 md:col-span-8 lg:col-span-5 lg:text-right">
            <Link
              href="/menu"
              className="inline-flex min-h-11 items-center gap-fib-1u rounded-md bg-yellow-500 px-fib-3u py-fib-1u font-display text-sm font-bold text-ink shadow-warm-sm transition-colors hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-yellow-500 focus-visible:outline-none"
            >
              View full menu
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        <ul className="mt-fib-8u grid gap-fib-2u sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <li key={cat.id}>
              <Link
                href={`/menu/${cat.slug}`}
                className="group flex min-h-11 items-center gap-fib-2u rounded-md border border-white/15 bg-green-950/60 p-fib-3u transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-green-950 focus-visible:ring-3 focus-visible:ring-yellow-500 focus-visible:outline-none motion-reduce:transition-none"
              >
                <CategoryIsocon iconKey={cat.iconKey} size={55} />
                <div className="min-w-0 flex-1">
                  <h3 className="text-fib-21 font-bold text-white">
                    {cat.name}
                  </h3>
                  <p className="text-fib-13 text-cream-200/85">
                    {cat.itemCount} {cat.itemCount === 1 ? "dish" : "dishes"}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
