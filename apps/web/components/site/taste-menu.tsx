"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ArrowRight, UtensilsCrossed } from "lucide-react"

import { PalmBackdrop } from "@/components/site/brand"
import { CarouselButton, GoldButton } from "@/components/site/cta"
import { formatNaira, menuHighlights, menuUrl } from "@/lib/site-config"

export function TasteMenu() {
  const scroller = useRef<HTMLUListElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const sync = useCallback(() => {
    const el = scroller.current
    if (!el) return
    setAtStart(el.scrollLeft <= 4)
    // 4px of slack absorbs sub-pixel rounding at the end of the track.
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    sync()
    window.addEventListener("resize", sync)
    return () => window.removeEventListener("resize", sync)
  }, [sync])

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current
    if (!el) return
    // Advance by roughly one card plus its gap.
    el.scrollBy({ left: dir * Math.max(200, el.clientWidth * 0.5), behavior: "smooth" })
  }

  return (
    <section
      id="menu"
      className="relative isolate overflow-hidden bg-sand-light py-20 lg:py-24"
    >
      <PalmBackdrop />

      <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
        {/* The printed menu floats its food lists on a translucent cream panel
            over the mural — the same treatment holds the listing here. */}
        <div className="rounded-2xl bg-card/78 p-6 shadow-[0_28px_70px_-46px_rgba(27,20,12,0.8)] ring-1 ring-ink/8 backdrop-blur-[2px] sm:p-9">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-12">
            <div>
              {/* Two-line lockup: a lighter lead-in above the heavy brand line. */}
              <h2 className="ch-display text-ink">
                <span className="block text-2xl font-semibold sm:text-[1.75rem]">
                  A taste of
                </span>
                <span className="block text-3xl whitespace-nowrap sm:text-[2.1rem]">
                  The Clubhouse
                </span>
              </h2>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
                From hearty meals to signature drinks, there&apos;s something for
                every mood.
              </p>
              <GoldButton href={menuUrl} className="mt-7">
                View full menu
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </GoldButton>
            </div>

            <div className="relative">
              <ul
                ref={scroller}
                onScroll={sync}
                className="ch-no-scrollbar -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 py-1 sm:-mx-9 sm:px-9 lg:mx-0 lg:px-0"
              >
                {menuHighlights.map((item) => (
                  <li
                    key={item.name}
                    className="w-[148px] shrink-0 snap-start sm:w-[162px]"
                  >
                    <article className="group overflow-hidden rounded-lg bg-card shadow-[0_14px_32px_-22px_rgba(27,20,12,0.7)] ring-1 ring-ink/8">
                      <div className="relative aspect-square overflow-hidden">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="180px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          // Branded stand-in until a dish photo is supplied. Kept
                          // in the cream family so gaps read as texture, not holes.
                          <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-sand to-[#e3d5bf]">
                            <UtensilsCrossed className="size-6 text-gold-deep/45" />
                            <span className="px-3 text-center text-[0.52rem] leading-tight tracking-[0.14em] text-ink-soft/55 uppercase">
                              Photo coming soon
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-3">
                        <h3 className="min-h-[2.2rem] text-[0.8rem] leading-snug font-semibold text-ink">
                          {item.name}
                        </h3>
                        <p className="mt-1 font-display text-sm font-bold text-gold-deep">
                          {formatNaira(item.price)}
                        </p>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>

              <CarouselButton
                direction="prev"
                onClick={() => scrollBy(-1)}
                disabled={atStart}
                className="absolute top-1/2 -left-3 hidden -translate-y-1/2 lg:grid"
              />
              <CarouselButton
                direction="next"
                onClick={() => scrollBy(1)}
                disabled={atEnd}
                className="absolute top-1/2 -right-3 hidden -translate-y-1/2 lg:grid"
              />
            </div>
          </div>

          {/* Carried over from the printed menu. */}
          <p className="mt-7 border-t border-ink/10 pt-4 text-center text-[0.68rem] tracking-[0.08em] text-ink-soft/70 uppercase">
            All our prices are inclusive of VAT &amp; FCT-ET
          </p>
        </div>
      </div>
    </section>
  )
}
