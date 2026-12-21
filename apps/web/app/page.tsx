import {
  getCategories,
  getDefaultCombosByDishIds,
  getMenuItems,
} from "@workspace/db/queries/menu"
import { DishKinds } from "@/components/home/dish-kinds"
import { HeroCarousel } from "@/components/home/hero/hero-carousel"
import { HowItWorks } from "@/components/home/how-it-works"
import { MenuPreview } from "@/components/home/menu-preview"
import { SocialProof } from "@/components/home/social-proof"
import { TopPickSection } from "@/components/home/top-pick"
import { VisitReserve } from "@/components/home/visit-reserve"
import { JsonLd } from "@/components/seo/json-ld"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { site } from "@/lib/site-config"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const [categories, items] = await Promise.all([
    getCategories(),
    getMenuItems(),
  ])

  const defaultCombos = await getDefaultCombosByDishIds(items.map((i) => i.id))

  const TOP_PICK_SLUGS = [
    "jollof-rice",
    "suya",
    "pounded-yam",
    "ofada-rice-with-ayamase",
    "nkwobi",
  ]
  const topDishes = TOP_PICK_SLUGS.map((slug) =>
    items.find((item) => item.slug === slug)
  ).filter((d): d is NonNullable<typeof d> => Boolean(d))
  const topDish = topDishes[0] ?? items[0]

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Restaurant",
          name: site.name,
          description: site.tagline,
          servesCuisine: "Nigerian",
          priceRange: "₦₦",
          telephone: site.phones[0] ?? undefined,
          address: {
            "@type": "PostalAddress",
            streetAddress: site.address.line1,
            addressLocality: site.address.line2,
            addressCountry: "NG",
          },
        }}
      />
      <SiteHeader />
      <main id="main-content">
        <HeroCarousel />
        <DishKinds categories={categories} />
        <TopPickSection
          topDish={topDish}
          topDishes={topDishes}
          defaultCombos={defaultCombos}
        />
        <HowItWorks />
        <MenuPreview
          categories={categories}
          items={items}
          defaultCombos={defaultCombos}
        />
        <SocialProof />
        <VisitReserve />
      </main>
      <SiteFooter />
    </>
  )
}
