"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"

import { IsoconDish } from "@workspace/ui/icons/isocons"
import { cn } from "@workspace/ui/lib/utils"
import type {
  DefaultComboSelection,
  MenuItemListEntry,
} from "@workspace/db/queries/menu"
import { useCart } from "@/components/cart/cart-provider"
import { SpiceMeter } from "@/components/menu/spice-meter"
import { getAsset, getDishCutout } from "@/lib/assets"
import { formatNairaFromKobo } from "@/lib/format"

const PROMO_CARDS = [
  {
    slug: "amala-ogbono",
    href: "/dish/amala",
    title: "Amala & Ogbono",
    subtitle: "Top rated swallow & soup",
    cardClass: "bg-sun-50 text-ink border border-line/70",
    ctaClass: "bg-yellow-500 text-ink hover:bg-yellow-600",
  },
  {
    slug: "moi-moi",
    href: "/dish/moi-moi",
    title: "Leaf Moi Moi",
    subtitle: "Steamed with boiled egg",
    cardClass: "bg-green-700 text-white",
    ctaClass: "bg-yellow-500 text-ink hover:bg-yellow-600",
  },
  {
    slug: "fried-plantain",
    href: "/dish/bole-roasted-plantain",
    title: "Golden Dodo",
    subtitle: "Sweet ripe plantain slices",
    cardClass: "bg-yellow-500 text-ink",
    ctaClass: "bg-ink text-sun-100 hover:bg-green-950",
  },
] as const

const FALLBACK_PICKS: Array<{
  id: string
  slug: string
  name: string
  description: string
  cutoutKey: string
  priceKobo: number
  spiceLevel: number
  isAvailable: boolean
  fallbackImage?: string
}> = [
  {
    id: "jollof-rice",
    slug: "jollof-rice",
    name: "Jollof Rice",
    description:
      "Smoky party jollof with glazed grilled chicken, dodo, and coleslaw",
    cutoutKey: "top-pick-jollof-chicken",
    priceKobo: 350000,
    spiceLevel: 1,
    isAvailable: true,
  },
]

const PICK_CUTOUT_MAP: Record<string, string> = {
  "jollof-rice": "top-pick-jollof-chicken",
  suya: "suya",
  "pounded-yam": "pounded-yam-egusi",
  "ofada-rice-with-ayamase": "ofada-ayamase",
  nkwobi: "nkwobi",
}

export function TopPickSection({
  topDish,
  topDishes = [],
  defaultCombos = {},
}: {
  topDish?: MenuItemListEntry
  topDishes?: MenuItemListEntry[]
  defaultCombos?: Record<string, DefaultComboSelection>
}) {
  const { addItem } = useCart()
  const [index, setIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const touchStartX = React.useRef<number | null>(null)

  const slides = React.useMemo(() => {
    const source = topDishes.length > 0 ? topDishes : topDish ? [topDish] : []
    if (source.length === 0) return FALLBACK_PICKS
    return source.map((d) => ({
      id: d.id,
      slug: d.slug,
      name: d.name,
      description: d.description,
      cutoutKey: PICK_CUTOUT_MAP[d.slug] ?? d.slug,
      priceKobo: d.priceKobo,
      spiceLevel: d.spiceLevel,
      isAvailable: d.isAvailable,
      fallbackImage: d.images[0]?.url,
    }))
  }, [topDish, topDishes])

  React.useEffect(() => {
    if (paused || slides.length <= 1) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [paused, slides.length])

  const active = slides[index] ?? slides[0]!
  const activeCombo = defaultCombos[active.id]
  const activeUnitPriceKobo = active.priceKobo + (activeCombo?.extraKobo ?? 0)
  const cutout = getAsset(active.cutoutKey) ?? getDishCutout(active.slug)
  const imageSrc: string | undefined = cutout?.file ?? active.fallbackImage

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length)
  const next = () => setIndex((i) => (i + 1) % slides.length)

  return (
    <section
      aria-labelledby="top-pick-heading"
      className="bg-sun-200 py-fib-13u dark:bg-green-950"
    >
      <div className="mx-auto max-w-[1240px] px-fib-2u lg:px-fib-3u">
        {/* Fibonacci 8:5 split */}
        <div className="fib-grid items-stretch">
          {/* Interactive Top Pick Carousel card (8 cols) */}
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null
              setPaused(true)
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current !== null) {
                const dx =
                  (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current
                if (dx > 40) prev()
                if (dx < -40) next()
                touchStartX.current = null
              }
              setPaused(false)
            }}
            className="col-span-5 flex flex-col justify-between rounded-lg border border-line/70 bg-sun-50 p-fib-2u shadow-card sm:p-fib-3u md:col-span-8 lg:col-span-8 lg:p-fib-5u dark:border-green-700/40 dark:bg-card"
          >
            <div className="flex items-start justify-between gap-fib-2u">
              <div className="min-h-[86px] min-w-0 flex-1 pr-2 sm:min-h-[108px]">
                <p className="font-script-accent text-[24px] leading-none text-yellow-800 sm:text-[28px] dark:text-yellow-500">
                  Our top pick
                </p>
                <div className="relative mt-1 min-h-[60px] sm:min-h-[76px]">
                  {slides.map((s, i) => (
                    <div
                      key={`copy-${s.slug}`}
                      aria-hidden={i !== index}
                      className={cn(
                        "transition-all duration-700 ease-out",
                        i === index
                          ? "relative opacity-100 translate-y-0"
                          : "pointer-events-none absolute inset-0 opacity-0 translate-y-2"
                      )}
                    >
                      {i === index ? (
                        <h2
                          id="top-pick-heading"
                          className="text-2xl leading-tight font-extrabold text-ink sm:text-fib-34 dark:text-sun-100"
                        >
                          {s.name}
                        </h2>
                      ) : (
                        <p className="text-2xl leading-tight font-extrabold text-ink sm:text-fib-34 dark:text-sun-100">
                          {s.name}
                        </p>
                      )}
                      <p className="mt-0.5 line-clamp-2 max-w-md text-xs text-ink-soft sm:mt-1 sm:text-sm dark:text-sun-200/85">
                        {defaultCombos[s.id]?.optionLabels?.length
                          ? `Combo: ${defaultCombos[s.id]!.optionLabels.join(" · ")}`
                          : s.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-fib-1u">
                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prev}
                      aria-label="Previous top pick"
                      className="hidden size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink hover:bg-sun-200 sm:inline-flex"
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={next}
                      aria-label="Next top pick"
                      className="hidden size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink hover:bg-sun-200 sm:inline-flex"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </>
                )}
                <Link
                  href={`/dish/${active.slug}`}
                  className="inline-flex min-h-11 items-center gap-1 pl-1 text-fib-13 font-bold text-green-700 hover:underline focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:pl-2 dark:text-yellow-500"
                >
                  Details
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>

            <div className="relative my-fib-2u h-[210px] w-full overflow-hidden rounded-md bg-sun-100/80 sm:my-fib-3u sm:h-[300px] dark:bg-green-950/50">
              {slides.map((s, i) => {
                const sCutout = getAsset(s.cutoutKey) ?? getDishCutout(s.slug)
                const sSrc: string | undefined = sCutout?.file ?? s.fallbackImage
                const sAlt = sCutout?.alt ?? s.name
                return (
                  <div
                    key={`slide-img-${s.slug}`}
                    aria-hidden={i !== index}
                    className={cn(
                      "absolute inset-0 flex items-center justify-center p-fib-2u transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-fib-3u",
                      i === index
                        ? "opacity-100 scale-100 rotate-0"
                        : "pointer-events-none opacity-0 scale-95 -rotate-2"
                    )}
                  >
                    {sSrc ? (
                      <Image
                        src={sSrc}
                        alt={sAlt}
                        fill
                        sizes="(max-width: 1024px) 90vw, 560px"
                        priority={i === 0}
                        className="cutout-shadow object-contain p-fib-2u sm:p-fib-3u"
                      />
                    ) : (
                      <IsoconDish size={89} />
                    )}
                  </div>
                )
              })}
            </div>

            <div className="flex flex-col gap-fib-1u sm:flex-row sm:items-center sm:justify-between sm:gap-fib-2u">
              <div className="flex items-center justify-between gap-fib-2u sm:justify-start">
                <div className="flex items-center gap-fib-1u sm:gap-fib-2u">
                  <span className="font-display text-lg font-bold text-ink sm:text-fib-21 dark:text-sun-100">
                    {!active.isAvailable && activeUnitPriceKobo === 0
                      ? "Price pending"
                      : formatNairaFromKobo(activeUnitPriceKobo)}
                  </span>
                  <SpiceMeter level={active.spiceLevel} />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    addItem({
                      dishId: active.id,
                      menuItemId: active.id,
                      slug: active.slug,
                      name: active.name,
                      optionIds: activeCombo?.optionIds ?? [],
                      optionLabels: activeCombo?.optionLabels ?? [],
                      unitPriceKobo: activeUnitPriceKobo,
                      imageFile: imageSrc,
                    })
                  }
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-yellow-500 px-fib-3u font-display text-xs font-bold text-ink shadow-warm-sm hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:hidden"
                >
                  Add to cart
                </button>
              </div>

              {slides.length > 1 && (
                <div
                  className="flex items-center justify-center gap-1.5"
                  role="tablist"
                  aria-label="Top pick slides"
                >
                  {slides.map((s, i) => (
                    <button
                      key={s.slug}
                      type="button"
                      role="tab"
                      aria-selected={i === index}
                      aria-label={`Show ${s.name}`}
                      onClick={() => setIndex(i)}
                      className="flex min-h-8 cursor-pointer items-center px-0.5 sm:min-h-11"
                    >
                      <span
                        className={cn(
                          "block h-1.5 rounded-full transition-all duration-300",
                          i === index
                            ? "w-7 bg-green-700"
                            : "w-1.5 bg-green-700/25"
                        )}
                      />
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  addItem({
                    dishId: active.id,
                    menuItemId: active.id,
                    slug: active.slug,
                    name: active.name,
                    optionIds: activeCombo?.optionIds ?? [],
                    optionLabels: activeCombo?.optionLabels ?? [],
                    unitPriceKobo: activeUnitPriceKobo,
                    imageFile: imageSrc,
                  })
                }
                className="hidden min-h-11 cursor-pointer items-center rounded-full bg-yellow-500 px-fib-5u font-display text-sm font-bold text-ink shadow-warm-sm hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:inline-flex"
              >
                Add to cart
              </button>
            </div>
          </div>

          {/* 3 clean promo cards (5 cols) */}
          <div className="col-span-5 flex flex-col justify-between gap-fib-2u md:col-span-8 lg:col-span-5">
            {PROMO_CARDS.map((promo) => {
              const asset = getDishCutout(promo.slug)
              return (
                <Link
                  key={promo.slug}
                  href={promo.href}
                  className={`group flex flex-1 items-center justify-between gap-fib-2u rounded-lg p-fib-3u shadow-card transition-transform duration-300 hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none ${promo.cardClass}`}
                >
                  <div className="min-w-0 flex-1 space-y-fib-1u">
                    <div>
                      <h3 className="text-fib-21 font-bold">{promo.title}</h3>
                      <p className="text-fib-13 opacity-80">{promo.subtitle}</p>
                    </div>
                    <span
                      className={`inline-flex min-h-9 items-center gap-1 rounded-full px-fib-2u font-display text-fib-13 font-bold transition-colors ${promo.ctaClass}`}
                    >
                      Order <ArrowRight className="size-3.5" />
                    </span>
                  </div>

                  <div className="flex size-24 shrink-0 items-center justify-center">
                    {asset ? (
                      <Image
                        src={asset.file}
                        alt={asset.alt}
                        width={96}
                        height={96}
                        className="cutout-shadow size-full object-contain transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
                      />
                    ) : (
                      <IsoconDish size={55} />
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
