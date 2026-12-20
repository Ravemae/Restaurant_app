import type { Metadata } from "next"
import { notFound } from "next/navigation"

import {
  getActivePromoBanners,
  getCategories,
  getDietaryTags,
  getMenuItems,
} from "@workspace/db/queries/menu"
import { MenuBrowser } from "@/components/menu/menu-browser"
import { PromoBannerStrip } from "@/components/menu/promo-banner-strip"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"

export const dynamic = "force-dynamic"

type Params = Promise<{ category: string }>
type SearchParams = Promise<{
  q?: string | string[]
  tag?: string | string[]
  available?: string | string[]
  page?: string | string[]
}>

export async function generateMetadata({
  params,
}: {
  params: Params
}): Promise<Metadata> {
  const { category: slug } = await params
  const categories = await getCategories()
  const match = categories.find((c) => c.slug === slug)
  if (!match) {
    return { title: "Category not found" }
  }
  return {
    title: `${match.name} — Menu`,
    description: `Browse ${match.name} dishes on our Nigerian food menu.`,
  }
}

export default async function CategoryMenuPage({
  params,
  searchParams,
}: {
  params: Params
  searchParams: SearchParams
}) {
  const { category: categorySlug } = await params
  const query = await searchParams
  const searchQuery = typeof query.q === "string" ? query.q : undefined
  const activeTagSlugs = Array.isArray(query.tag)
    ? query.tag
    : typeof query.tag === "string"
      ? [query.tag]
      : []
  const availableOnly = query.available === "1"
  const currentPage =
    typeof query.page === "string" ? Math.max(1, Number(query.page) || 1) : 1

  const [categories, tags, items, banners] = await Promise.all([
    getCategories(),
    getDietaryTags(),
    getMenuItems({
      categorySlug,
      search: searchQuery,
      tagSlugs: activeTagSlugs,
      availableOnly,
    }),
    getActivePromoBanners(),
  ])

  const exists = categories.some((c) => c.slug === categorySlug)
  if (!exists) {
    notFound()
  }

  return (
    <>
      <SiteHeader />
      <main>
        <PromoBannerStrip banners={banners} />
        <MenuBrowser
          categories={categories}
          tags={tags}
          items={items}
          activeCategorySlug={categorySlug}
          searchQuery={searchQuery}
          activeTagSlugs={activeTagSlugs}
          availableOnly={availableOnly}
          currentPage={currentPage}
        />
      </main>
      <SiteFooter />
    </>
  )
}
