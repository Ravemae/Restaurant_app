"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ArrowDown, ArrowRight } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { getAsset, getHeroPlatterPair } from "@/lib/assets"
import { MOTION } from "@/lib/motion"

gsap.registerPlugin(useGSAP)

export type HeroSlide = {
  id: string
  kicker: string
  headlineBefore: string
  scriptWord: string
  headlineAfter?: string
  subtitle: string
  ctaLabel: string
  ctaHref: string
  platterSlug: string
}

const SLIDES: HeroSlide[] = [
  {
    id: "welcome",
    kicker: "Welcome",
    headlineBefore: "Real Nigerian food, ",
    scriptWord: "delivered",
    headlineAfter: " fresh",
    subtitle: "Party jollof, smoky suya, slow-simmered soups, and warm small chops",
    ctaLabel: "Order now",
    ctaHref: "/menu",
    platterSlug: "01-the-spread",
  },
  {
    id: "rice",
    kicker: "Rice and grains",
    headlineBefore: "Smoky jollof, ",
    scriptWord: "party-style",
    subtitle: "Long-grain jollof, fried rice, plantain rice, and ofada ayamase",
    ctaLabel: "Order rice",
    ctaHref: "/menu/staples",
    platterSlug: "02-rice-and-grains",
  },
  {
    id: "soups",
    kicker: "Swallows and soups",
    headlineBefore: "Soups made ",
    scriptWord: "slow",
    subtitle: "Pounded yam, eba, and amala with egusi, ogbono, okro, and efo riro",
    ctaLabel: "Order soups",
    ctaHref: "/menu/soups",
    platterSlug: "03-swallows-and-soups",
  },
  {
    id: "grills",
    kicker: "Grills and suya",
    headlineBefore: "Fire, pepper and ",
    scriptWord: "yaji",
    subtitle: "Char-grilled beef suya, nkwobi, kilishi, roasted yam, and bole",
    ctaLabel: "Order grills",
    ctaHref: "/menu/grills",
    platterSlug: "04-grills-and-suya",
  },
  {
    id: "snacks",
    kicker: "Small chops",
    headlineBefore: "Little bites, ",
    scriptWord: "big",
    headlineAfter: " flavor",
    subtitle: "Golden puff puff, crisp akara, meat pies, samosas, and moi moi",
    ctaLabel: "Order snacks",
    ctaHref: "/menu/snacks",
    platterSlug: "05-small-chops",
  },
  {
    id: "drinks",
    kicker: "Drinks and sweets",
    headlineBefore: "Cool drinks, ",
    scriptWord: "sweet",
    headlineAfter: " endings",
    subtitle: "Chilled zobo, citrus chapman, kunu, palm wine, and fruit salad",
    ctaLabel: "Order drinks",
    ctaHref: "/menu/drinks",
    platterSlug: "06-drinks-and-sweets",
  },
]

const AUTO_MS = 6500

export function HeroCarousel() {
  const [index, setIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const [reducedMotion, setReducedMotion] = React.useState(false)
  const scopeRef = React.useRef<HTMLElement>(null)
  const touchStartX = React.useRef<number | null>(null)
  const isFirstRender = React.useRef(true)

  const ingredientPepper = getAsset("scotch-bonnet")
  const ingredientTomato = getAsset("plum-tomato-half")
  const activeSlide = SLIDES[index] ?? SLIDES[0]!

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReducedMotion(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  React.useEffect(() => {
    const onVis = () => {
      if (document.hidden) setPaused(true)
    }
    document.addEventListener("visibilitychange", onVis)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [])

  React.useEffect(() => {
    if (paused || reducedMotion) return
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length)
    }, AUTO_MS)
    return () => window.clearInterval(timer)
  }, [paused, reducedMotion])

  useGSAP(
    () => {
      if (reducedMotion) return
      const root = scopeRef.current
      if (!root) return

      const headline = root.querySelector<HTMLElement>("[data-carousel-headline]")
      const script = root.querySelector<HTMLElement>("[data-carousel-script]")
      const platter = root.querySelector<HTMLElement>("[data-carousel-platter]")

      const tl = gsap.timeline({ defaults: { ease: MOTION.ease.out } })

      if (platter) {
        tl.from(
          platter,
          {
            scale: isFirstRender.current ? 1.03 : 1.04,
            opacity: isFirstRender.current ? 1 : 0.7,
            duration: isFirstRender.current
              ? MOTION.duration.scene
              : MOTION.duration.slow,
          },
          0
        )
      }

      if (headline) {
        tl.from(
          headline,
          {
            yPercent: 100,
            opacity: 0,
            duration: MOTION.duration.base,
          },
          0.08
        )
      }

      if (script) {
        tl.from(
          script,
          {
            scale: 0.92,
            opacity: 0,
            duration: MOTION.duration.base,
            ease: MOTION.ease.pop,
          },
          0.22
        )
      }

      isFirstRender.current = false
    },
    { scope: scopeRef, dependencies: [index, reducedMotion], revertOnUpdate: true }
  )

  const prev = () => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length)
  const next = () => setIndex((i) => (i + 1) % SLIDES.length)

  const { desktop: desktopPlatter, mobile: mobilePlatter } =
    getHeroPlatterPair(activeSlide.platterSlug)

  return (
    <section
      ref={scopeRef}
      id="top"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Nigerian food platters"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev()
        if (e.key === "ArrowRight") next()
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return
        const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current
        if (dx > 45) prev()
        if (dx < -45) next()
        touchStartX.current = null
      }}
      className="bg-sun-100 px-fib-1u pt-fib-1u pb-fib-3u lg:px-fib-3u lg:pt-fib-2u lg:pb-fib-3u dark:bg-green-950"
    >
      {index === 0 && (() => {
        const slide2 = getHeroPlatterPair(SLIDES[1]!.platterSlug).desktop
        return slide2 ? (
          <link rel="preload" as="image" href={slide2.file} />
        ) : null
      })()}

      <div aria-live={paused ? "polite" : "off"} className="sr-only">
        Slide {index + 1} of {SLIDES.length}: {activeSlide.kicker}
      </div>

      {/* Wide contained full-bleed hero frame */}
      <div className="relative mx-auto max-w-[1360px]">
        <div
          aria-label={`${index + 1} of ${SLIDES.length}`}
          className="relative h-[84svh] min-h-[540px] max-h-[820px] w-full overflow-hidden rounded-lg bg-green-950 shadow-warm-md"
        >
          {/* Full-width background platter image */}
          <div data-carousel-platter="" className="absolute inset-0">
            {desktopPlatter && (
              <Image
                src={desktopPlatter.file}
                alt={desktopPlatter.alt}
                fill
                priority={index === 0}
                loading={index <= 1 ? "eager" : "lazy"}
                sizes="(max-width: 1024px) 100vw, 1360px"
                className="hidden object-cover object-center lg:block"
              />
            )}
            {mobilePlatter && (
              <Image
                src={mobilePlatter.file}
                alt={mobilePlatter.alt}
                fill
                priority={index === 0}
                loading={index <= 1 ? "eager" : "lazy"}
                sizes="(max-width: 1024px) 96vw, 1360px"
                className="object-cover object-center lg:hidden"
              />
            )}
          </div>

          {/* Darkened top & bottom scrim so transparent nav + bottom headline read cleanly */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/25 to-black/80"
          />

          {/* Overlay content at bottom of hero */}
          <div className="relative z-10 flex h-full flex-col justify-end p-fib-3u text-white lg:p-fib-5u">
            <div className="flex flex-col gap-fib-3u lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-fib-1u">
                <p className="text-fib-13 font-bold tracking-[0.2em] text-yellow-500 uppercase">
                  {activeSlide.kicker}
                </p>

                <div className="overflow-hidden">
                  <h1
                    key={activeSlide.id}
                    data-carousel-headline=""
                    className="text-fib-89 font-extrabold tracking-tight text-white"
                  >
                    {activeSlide.headlineBefore}
                    <span
                      data-carousel-script=""
                      className="font-script-accent inline-block -rotate-2 text-[clamp(2rem,3.6vw,3.4rem)] text-yellow-500"
                    >
                      {activeSlide.scriptWord}
                    </span>
                    {activeSlide.headlineAfter}
                  </h1>
                </div>

                <p className="max-w-lg text-sm text-white/85 sm:text-base">
                  {activeSlide.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-fib-2u">
                <Link
                  href={activeSlide.ctaHref}
                  className="inline-flex min-h-11 items-center gap-fib-1u rounded-full bg-yellow-500 px-fib-5u font-display text-sm font-bold text-ink shadow-warm-sm transition-colors hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-yellow-500 focus-visible:outline-none"
                >
                  {activeSlide.ctaLabel}
                  <ArrowRight className="size-4" />
                </Link>

                <Link
                  href="/menu"
                  className="inline-flex min-h-11 items-center rounded-full border border-white/40 bg-black/25 px-fib-3u font-display text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/15 focus-visible:ring-3 focus-visible:ring-yellow-500 focus-visible:outline-none"
                >
                  See full menu
                </Link>
              </div>
            </div>

            {/* Slide controls */}
            <div className="mt-fib-3u flex items-center justify-between border-t border-white/20 pt-fib-2u">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose a platter">
                {SLIDES.map((slide, i) => {
                  const active = i === index
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Slide ${i + 1}: ${slide.kicker}`}
                      onClick={() => setIndex(i)}
                      className="flex min-h-11 cursor-pointer items-center px-0.5 focus-visible:ring-3 focus-visible:ring-yellow-500 focus-visible:outline-none"
                    >
                      <span
                        className={cn(
                          "block h-1.5 rounded-full transition-all",
                          active
                            ? "w-8 bg-yellow-500"
                            : "w-2 bg-white/40 hover:bg-white/70"
                        )}
                      />
                    </button>
                  )
                })}
              </div>

              <span className="hidden text-fib-13 text-white/75 sm:inline">
                Open Daily 10AM–10PM · Pickup &amp; Delivery
              </span>
            </div>
          </div>
        </div>

        {/* Cut pepper / tomato scroll indicator centered in the intersection */}
        <div className="mt-fib-3u flex justify-center">
          <a
            href="#dish-kinds"
            className="inline-flex min-h-11 items-center gap-fib-1u rounded-full border border-line/80 bg-sun-50 px-fib-3u py-1 font-display text-fib-13 font-bold text-ink shadow-warm-sm transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none dark:border-green-700/40 dark:bg-green-950 dark:text-sun-100"
          >
            {(ingredientTomato || ingredientPepper) && (
              <Image
                src={(ingredientTomato ?? ingredientPepper)!.file}
                alt=""
                width={28}
                height={28}
                aria-hidden="true"
                className="size-7 object-contain"
              />
            )}
            <span>Scroll to explore</span>
            <ArrowDown className="size-3.5 text-green-700 dark:text-yellow-500" />
          </a>
        </div>
      </div>
    </section>
  )
}
