"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import type { ActivePromoBanner } from "@workspace/db/queries/menu"

const TONE_CLASSES: Record<string, string> = {
  green: "bg-green-700 text-white",
  yellow: "bg-yellow-500 text-ink",
  cream: "bg-sun-200 text-ink border border-line/80",
}

const CTA_CLASSES: Record<string, string> = {
  green: "bg-yellow-500 text-ink hover:bg-yellow-600",
  yellow: "bg-green-950 text-white hover:bg-green-700",
  cream: "bg-green-700 text-white hover:bg-green-950",
}

export function PromoBannerStrip({
  banners,
}: {
  banners: ActivePromoBanner[]
}) {
  const [index, setIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const [reduced, setReduced] = React.useState(false)

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  React.useEffect(() => {
    if (paused || reduced || banners.length <= 1) return
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % banners.length)
    }, 5000)
    return () => window.clearInterval(id)
  }, [paused, reduced, banners.length])

  if (banners.length === 0) return null
  const active = banners[index] ?? banners[0]!

  return (
    <section
      aria-label="Promotional offers"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="mx-auto max-w-[1360px] px-fib-2u pt-fib-2u lg:px-fib-3u lg:pt-fib-3u"
    >
      <div
        className={cn(
          "enter-from-left relative grid grid-cols-12 items-center gap-fib-2u overflow-hidden rounded-lg p-fib-3u shadow-card transition-colors duration-300 lg:px-fib-5u",
          TONE_CLASSES[active.tone] ?? TONE_CLASSES.green
        )}
      >
        <div className="col-span-7 space-y-1.5 sm:col-span-8">
          <span className="inline-block rounded-full bg-black/15 px-2.5 py-0.5 font-display text-[0.6875rem] font-bold tracking-wider uppercase">
            {active.badge}
          </span>
          <h2 className="text-lg leading-tight font-extrabold sm:text-fib-34">
            {active.title}
          </h2>
          <p className="text-fib-13 opacity-90 sm:text-sm">{active.subtitle}</p>

          <div className="flex flex-wrap items-center gap-fib-2u pt-fib-1u">
            <Link
              href={active.ctaHref}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-full px-fib-3u font-display text-fib-13 font-bold shadow-warm-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
                CTA_CLASSES[active.tone] ?? CTA_CLASSES.green
              )}
            >
              {active.ctaLabel}
              <ArrowRight className="size-3.5" />
            </Link>

            {banners.length > 1 && (
              <div className="flex items-center gap-1" role="tablist" aria-label="Promo slides">
                {banners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    aria-label={`Promo ${i + 1}: ${b.badge}`}
                    onClick={() => setIndex(i)}
                    className="flex min-h-11 cursor-pointer items-center px-0.5 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <span
                      className={cn(
                        "block h-1.5 rounded-full transition-all",
                        i === index ? "w-6 bg-current" : "w-1.5 bg-current/35"
                      )}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="relative col-span-5 flex aspect-square w-full max-w-[180px] items-center justify-center justify-self-end sm:col-span-4 sm:max-w-[210px]">
          <Image
            src={active.imageUrl}
            alt={active.title}
            fill
            sizes="(max-width: 640px) 180px, 210px"
            className="cutout-shadow object-contain"
          />
        </div>
      </div>
    </section>
  )
}
