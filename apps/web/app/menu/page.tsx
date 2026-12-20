import type { Metadata } from "next"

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

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Browse freshly prepared Nigerian staples, swallows, soups, grills, snacks, and drinks.",
}

type SearchParams = Promise<{
  q?: string | string[]
  tag?: string | string[]
  available?: string | string[]
  page?: string | string[]
}>

export default async function MenuPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const params = await searchParams
  const searchQuery = typeof params.q === "string" ? params.q : undefined
  const activeTagSlugs = Array.isArray(params.tag)
    ? params.tag
    : typeof params.tag === "string"
      ? [params.tag]
      : []
  const availableOnly = params.available === "1"
  const currentPage =
    typeof params.page === "string" ? Math.max(1, Number(params.page) || 1) : 1

  const [categories, tags, items, banners] = await Promise.all([
    getCategories(),
    getDietaryTags(),
    getMenuItems({
      search: searchQuery,
      tagSlugs: activeTagSlugs,
      availableOnly,
    }),
    getActivePromoBanners(),
  ])

  return (
    <>
      <SiteHeader />
      <main>
        <PromoBannerStrip banners={banners} />
        <MenuBrowser
          categories={categories}
          tags={tags}
          items={items}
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
